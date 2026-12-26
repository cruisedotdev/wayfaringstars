// The exam (Agnes Khan's horror; docs/khan/HORROR17.md). Byerley's.
//
// A hall that's full of desks, and one of them's got a lamp on. She sits down, turns the paper over, and answers twelve questions about herself (exam_ask.js makes them out of the save). After each answer another
// lamp comes on, further away than the last one, and there's somebody writing there. The clock goes backward, five minutes for each question, and at the end of it it's the same time as when it started.
//
//   spec: { seed, paper: [{ q, right, opts, her, why }], num }   → { right, of, done }
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { blank } from '../stands.js';
import { still } from '../shimmer.js';
import { gentle, dist, clamp, ease, wrap } from '../view.js';
import { TINT } from '../../../content/paths/agnes_khan/horror/deal.js';
import { plainHall } from './drill_way.js';
import { hall, EYE } from './exam_hall.js';

const START = 4 * 60 + 10; const EACH = 5; const RULES = ['Answer all of the questions. Only one of the answers is right.', 'You can take as long as you like. You have to be finished when it started.'];
const PEN = { fontFamily: "'Reenie Beanie', 'Segoe Print', cursive", fontSize: '25px', lineHeight: '.95', color: '#0b0b0b' };

// The paper. o: { onAnswer(n, ok), onEnd({ right, of }), narrow }     It's black on white, and the marks on it are in pencil.
function exam(spec, o) {
  const P = spec.paper; let i = -1; let right = 0; let said = null; let over = false;
  const el = h('div', { role: 'group', 'aria-label': 'The exam paper', 'data-dwell': 'no', style: { background: '#dcdcdc', color: '#0b0b0b', padding: '16px 20px 18px', fontFamily: 'var(--pixel)', fontSize: '21px', lineHeight: '1.15', display: 'grid', gap: '12px', alignContent: 'start', boxSizing: 'border-box', overflow: 'auto', userSelect: 'none', ...o.style } });
  const line = { borderTop: '2px solid #0b0b0b', paddingTop: '10px' }; const go = (t, f) => h('button', { type: 'button', class: 'dk-exam-go', style: { font: 'inherit', background: '#0b0b0b', color: '#fff', border: '0', padding: '6px 14px 7px', cursor: 'pointer', justifySelf: 'start' }, onclick: f }, t);
  const pick = (t) => { if (said != null || over || i < 0) return; const q = P[i]; if (!q.opts.includes(t)) return; said = t; const ok = t === q.right; if (ok) right += 1; snd.play('pageturn', { v: 0.12 }); snd.play('writing', { v: 0.4 }); draw(); el.scrollTop = el.scrollHeight; o.onAnswer?.(i + 1, ok); el.querySelector('.dk-exam-go')?.focus({ preventScroll: true }); };
  const next = () => { if (over) return; if (i >= P.length - 1) { over = true; snd.play('pageturn', { v: 0.6 }); o.onEnd?.({ right, of: P.length }); return; } i += 1; said = null; snd.play('pageturn', { v: 0.5 }); draw(); el.scrollTop = 0; el.querySelector('button')?.focus({ preventScroll: true }); };
  const draw = () => {
    clear(el); if (i < 0) { el.append(h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '12px' } }, h('span', 'EXAM'), h('span', `No. ${spec.num}`)), ...RULES.map((t, k) => h('div', k ? {} : { style: line }, t)), go('BEGIN', next)); return; }
    const q = P[i]; el.append(h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '12px' } }, h('span', `${i + 1} of ${P.length}`), h('span', `No. ${spec.num}`)));
    const top = h('div', { style: { ...line, display: 'grid', gap: '8px' } }); if (q.her) top.append(h('div', { style: { border: '1px solid #0b0b0b', padding: '7px 11px 8px', display: 'grid', gap: '4px' } }, h('div', `You ask, “${q.her[0]}”`), h('div', `She says, “${q.her[1]}”`))); top.append(h('div', { style: { fontSize: '24px', lineHeight: '1.1' } }, q.q)); el.append(top);
    const list = h('div', { style: { display: 'grid', gap: '6px' } }); q.opts.forEach((t, k) => { const mine = said === t; const ok = t === q.right; const b = h('button', { type: 'button', disabled: said != null, onclick: () => pick(t), style: { font: 'inherit', textAlign: 'left', display: 'grid', gridTemplateColumns: '1.6em 1fr auto', gap: '8px', alignItems: 'baseline', background: mine ? '#0b0b0b' : 'transparent', color: mine ? '#fff' : '#0b0b0b', opacity: said != null && !mine && !ok ? '.45' : '1', border: '1px solid #0b0b0b', padding: '6px 11px 7px', cursor: said == null ? 'pointer' : 'default' } }, h('span', String(k + 1)), h('span', t), said != null && (mine || ok) ? h('span', ok ? 'right' : 'wrong') : null); if (said == null) { b.onmouseenter = () => { b.style.background = '#bcbcbc'; }; b.onmouseleave = () => { b.style.background = 'transparent'; }; } list.append(b); }); el.append(list);
    if (said != null) { if (q.why && said !== q.right) el.append(h('div', { style: PEN }, q.why)); el.append(go(i === P.length - 1 ? 'HAND IT IN' : 'NEXT QUESTION', next)); }
  };
  draw(); return { el, key(n) { if (i >= 0 && said == null) pick(P[i].opts[n - 1]); }, get i() { return i; }, get said() { return said; }, get right() { return right; }, next, stop() { over = true; } };
}

export function examWidget(io, spec) {
  let st = 'walk'; let t = 0; let k = 0; let from = null; let paper = null; let lit = 0; let done = 0; let mins = START; let ticks = null; let pens = null; let clean = null; let idle = 0; let warned = false; let res = null; const soft = gentle() ? 0.6 : 1; const calm = still(); const glow = []; const wait = [];
  const voice = (E, text, ms = 5200) => { E.S.say(text, { ms }); const p = E.S.el.lastElementChild; if (p) p.style.color = TINT.byerley; };
  const light = (E, n) => { if (glow[n]) return; glow[n] = 0.001; lit = Math.max(lit, n + 1); snd.play('switch', { v: 0.5 * soft / (1 + n * 0.55), pan: 0.3 }); };
  const over = (E, o) => { ticks?.stop(0.4); pens?.stop(0.2); paper?.stop(); clean?.(); E.end({ right: 0, of: spec.paper.length, ...o }); };
  return maze(io, spec, {
    label: 'The exam hall', start: 'way', from: { x: 0, z: -1.1 }, stub: 'blank', all: ['hall'], speed: 1.8,
    segs: { way: (E) => ({ ...plainHall(E.G, { look: 'school', len: 13, mouth: 'wall', end: 'pair', seed: spec.seed, tidy: true }), next: { out: 'hall' } }), hall: (E) => hall(E.G, { seed: spec.seed }), blank: (E) => blank(E.G) },
    begin(E) { snd.ready('clock', 'pencils', 'pageturn', 'firedoor', 'writing'); E.V.onEnd(() => { ticks?.stop(0.2); pens?.stop(0.2); clean?.(); }); if (window.WFS?.test) window.WFS.exam = { get st() { return st; }, get paper() { return paper; }, get lit() { return lit; }, later: (s) => { t += s; }, seat: () => { const H = E.cur; Object.assign(E.cam, { x: 0, z: H.seat.z + 0.9 }); } }; },
    step(E, dt) {
      const { cur, cam } = E; t += dt; for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D || D.open || D.locked || !cur.links[p] || st !== 'walk') continue; if (dist(cam, a.x, a.z) < 1.35) { D.dir = p === 'in' ? -1 : 1; D.open = true; D.t = 0; D.q = 0.7; snd.play('firedoor', { v: 0.32 * soft }); } }
      if (cur.id !== 'hall') { if (t > 30 && !idle) { idle = 1; E.W.say('Oh, go on. It’s only a door.'); } if (t > 440) over(E, { done: false }); return; }
      const H = cur; ticks ||= snd.loop('clock', { v: 0 }); const near = Math.exp(-dist(cam, 4.6, H.seat.z - 11) / 14); ticks.set({ v: 0.5 * near * soft, pan: 0.35 });
      // The other lamps, and how much writing there is.
      glow.forEach((v, n) => { if (v > 0 && v < 1) { glow[n] = Math.min(1, v + dt * (soft < 1 ? 2 : 6)); H.others[n].set(glow[n]); } }); if (pens && st !== 'end') pens.set({ v: Math.min(0.34, 0.07 + 0.025 * lit) * soft });
      // It goes back five minutes for each of the questions, and it creeps the rest of the time.
      if (st !== 'walk') { const to = START - EACH * done - (st === 'write' && paper?.i >= 0 && done < spec.paper.length ? Math.min(3.4, k * 0.12) : 0); mins += (Math.min(mins, to) - mins) * Math.min(1, dt * 1.6); H.clock.set(Math.floor(mins / 60), mins % 60); }
      if (st === 'walk') {
        const d = dist(cam, H.seat.x, H.seat.z + 0.35); H.walk(d); if (d < 1.25) E.offer('SIT DOWN', () => { st = 'sit'; k = 0; from = { x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; E.offer(null); E.C.walk = false; E.C.release(); snd.play('scrape', { v: 0.35, rate: 1.2 }); }); else E.offer(null);
        idle += dt; if (idle > 40 && d > 3) { idle = -30; E.W.say('That one’s got a lamp on. I bet that it’s mine.'); } if (t > 440) over(E, { done: false }); return;
      }
      if (st === 'sit') {
        // She sits down, and it's a bit to the left that she looks, so the rest of the hall's next to the paper and not behind it.
        k += dt / (calm ? 0.01 : 1.3); const u = ease(k); const wide = innerWidth > 760; const Y = wide ? -0.24 : 0.2; cam.x = from.x + (H.seat.x - from.x) * u; cam.z = from.z + (H.seat.z - from.z) * u; cam.yaw = from.yaw + wrap(Y - from.yaw) * u; cam.pitch = from.pitch + ((wide ? -0.03 : -0.4) - from.pitch) * u; H.eye = () => 1.5 + (EYE - 1.5) * u;
        if (k < 1) return; st = 'write'; k = 0; pens = null;
        paper = exam(spec, { style: { position: 'absolute', zIndex: 5, left: '14px', ...(wide ? { top: '52px', width: 'min(47%, 590px)', maxHeight: 'calc(100% - 78px)' } : { right: '14px', bottom: '14px', maxHeight: '60%' }) }, onAnswer(n) { done = n; k = 0; pens ||= snd.loop('pencils', { v: 0.03 }); if (n < spec.paper.length) light(E, n - 1); }, onEnd(r) { res = { ...r, done: true }; paper.el.remove(); st = 'end'; k = 0; pens?.stop(0.04); pens = null; } });
        E.root.append(paper.el); paper.el.querySelector('button')?.focus({ preventScroll: true }); const key = (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const n = '1234'.indexOf(e.key); if (n >= 0) { paper.key(n + 1); e.preventDefault(); } }; document.addEventListener('keydown', key); clean = () => document.removeEventListener('keydown', key); return;
      }
      cam.x = H.seat.x; cam.z = H.seat.z; k += dt;
      if (st === 'write') { if (t > 300 && !warned) { warned = true; voice(E, 'You’ve got two minutes left, greenhorn.'); } if (t > 425) { const r = paper.right; paper.stop(); paper.el.remove(); st = 'end'; k = 0; res = { right: r, of: spec.paper.length, done: false }; pens?.stop(0.04); pens = null; } return; }
      // Everybody stops writing when she does. Then the last lamp comes on.
      // On a narrow screen she was looking down at the paper, so she looks up.
      if (innerWidth <= 760 && k < 2.6) cam.pitch += (0.06 - cam.pitch) * (calm ? 1 : Math.min(1, dt * 2.2));
      const was = k - dt; const at = (a) => was < a && k >= a; if (at(1.4)) voice(E, 'Put your pencil down.'); if (at(4.4)) light(E, H.others.length - 1); if (at(9)) E.offer('STAND UP', () => over(E, res)); if (k > 48) over(E, res);
    },
  });
}

// ───────────────────────── in writing ─────────────────────────
const LAMPS = ['A lamp comes on, five rows in front of you. There’s somebody writing there.', 'There’s another one behind her.', 'Another lamp comes on. You can still see the pencil moving.', 'The next one’s too far away for that.', 'The floor goes up over there, the way it does in a lecture hall. The next lamp’s higher than the others.', 'They come on one behind the other. You can hear all of the pencils.', null, 'You thought that the hall stopped there.', null, 'The last one was only a dot, and there’s another one behind it.', null];
export function examText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE EXAM', [say, acts])); const show = (l, b, f) => { clear(say).append(...l.map((t) => h('p', t))); clear(acts).append(btn(b, f, { cls: 'pixel' })); }; let P = null; const key = (e) => { const n = '1234'.indexOf(e.key); if (n >= 0 && P) P.key(n + 1); }; document.addEventListener('keydown', key);
    const end = (r) => { document.removeEventListener('keydown', key); clear(io.stage); resolve({ ...r, done: true }); };
    const write = () => { clear(say); clear(acts); const note = h('p', 'The clock over there says ten past four. It’s going backward.'); P = exam(spec, { style: { marginTop: '12px' }, onAnswer(n) { const m = START - EACH * n; const c = `The clock says ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}.`; clear(note).append([LAMPS[n - 1], c].filter(Boolean).join(' ')); snd.play('switch', { v: 0.3 / (1 + n * 0.5) }); }, onEnd: after }); say.append(note, P.el); P.el.querySelector('button')?.focus({ preventScroll: true }); };
    const after = (r) => show(['You put your pencil down, and all of the other pencils stop, too.', 'Then the last lamp comes on. You nearly miss it, because it’s so small. You could run toward that for an hour and not get there.', 'The clock says ten past three.'], 'STAND UP', () => end(r));
    show(['The door’s open, and it’s dark on the other side of it. You can see the backs of chairs. They’re in rows, and the rows go on for as far as the light from the corridor does.', 'One of the desks has got a lamp on it. It’s right in the middle, and there isn’t another way to go.', 'There’s a sheet of paper on it, face down, and a pencil.'], 'SIT DOWN', write);
  });
}
