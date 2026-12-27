// What the girls say at the ghost stories (Agnes Khan's horror; docs/khan/HORROR18.md). Each line's up by the bed that it comes from, and it stays there when Khan turns her head.
// When she can't see that bed it's at the edge of the picture, on the side that it's on, with an arrow.
//
//   talk(E, { where, name, sound, hint }) → K     where(who) → { x, y, z } or null for Khan's own, at the bottom. name(who): for whoever's having it read out. sound(who, text)
//     K.run(list, then)     one after the other. list: [who, text] · { wait: secs } · { do: fn } · { ask: { a: [[button, line, extra]], no }, took(i) }, i is -1 when she's said nothing for a while
//     K.cut(list)           the same, but right after the line that's up now          K.aside(who, text)   somebody else says it, at the same time
//     K.next()              she's read it          K.stop()  K.step(dt)  K.busy  K.asking
//
// A line's up for a second and then another one for every twenty letters, and the one before it stays up as well, a bit darker, until the next one's done. So there's twice that long to
// read it. SPACE, or touching it, is for people who don't need that. After a few of those the rest of them go by a bit faster, too.
import { h, btn, modalOpen } from '../../dom.js';
import { choiceOf, choiceKey, keysOf, nameKey } from '../../keys.js';
import { coarse, clamp, bearing } from '../view.js';

const LONG = (t) => Math.max(1.9, 0.9 + t.length * 0.05); const flat = () => coarse() && innerHeight <= 480; /* a phone on its side: the answers are next to the arrows (style.css), and there's only room for one line */ const NEXT = () => { const l = keysOf('advance').filter((k) => !/^(arrow.*|[wasdqef])$/.test(k)); return l.length ? l : [' ']; }; /* the keys for the next line, without the ones that she walks with */ const QUIET = 9.5; // how long she's got to answer
export function talk(E, { where, name, sound = () => {}, hint = '' }) {
  const layer = h('div.story-talk'); const live = h('div.story-live', { 'aria-live': 'polite' }); const box = h('div.story-ask'); E.root.append(layer, live); const list = []; let now = null; let left = 0; let t = 0; let pace = 1; let skips = 0; let shown = 0; let last = null; let side = null; let asking = null; let then = null; const up = new Set();
  const put = (who, text, cls = '') => { const p = h(`p.story-line${cls}`, text); const el = { p, who, x: null, y: null, w: 0, h: 0, at: where(who) }; if (hint && shown < 4 && !cls.includes('aside')) p.append(h('span.story-hint', coarse() ? '▸' : `${nameKey(NEXT()[0]).toUpperCase()}  ${hint}`)); shown += 1; p.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); K.next(); }); layer.append(p); el.w = p.offsetWidth; el.h = p.offsetHeight; up.add(el); place(el, 1); live.textContent = `${name(who)}: ${text}`; E.io.record?.({ s: 'say', who: name(who), t: text }); sound(who, text); return el; };
  const drop = (el) => { if (!el) return; up.delete(el); el.p.classList.add('gone'); setTimeout(() => el.p.remove(), 350); };
  // Where it goes: over whoever's saying it, and never outside of the picture, or on top of a caption or the buttons.
  function place(el, k) {
    const [w, hh] = [layer.clientWidth, layer.clientHeight]; if (!w) return; const low = (coarse() ? 214 : 84) + (asking && !flat() ? box.offsetHeight + 8 : 0) + E.S.el.offsetHeight; const [mx, my] = [el.w / 2 + 12, el.h / 2]; let [x, y] = [w / 2, hh - low - my]; let way = '';
    if (el.at) {
      const c = E.V.body.pose(); const [dx, dy, dz] = [el.at.x - c.x, el.at.y - c.y, el.at.z - c.z]; const [sy, cy, sp, cp] = [Math.sin(c.yaw), Math.cos(c.yaw), Math.sin(c.pitch), Math.cos(c.pitch)]; const ahead = dx * sy - dz * cy; const f = 1 / Math.tan(c.fov / 2); const deep = ahead * cp + dy * sp; const b = bearing(c, el.at.x, el.at.z); const px = w / 2 + (dx * cy + dz * sy) / Math.max(0.05, deep) * f * hh / 2;
      if (deep > 0.15 && px > -20 && px < w + 20) { x = px; y = hh / 2 - (dy * cp - ahead * sp) / deep * f * hh / 2 - my - 10; } else { x = b < 0 ? 0 : w; y = hh * 0.46; way = b < 0 ? 'l' : 'r'; }
      x = clamp(x, mx, Math.max(mx, w - mx)); y = clamp(y, my + 60, hh - low - my);
    }
    if (el.x == null) { el.x = x; el.y = y; } else { el.x += (x - el.x) * k; el.y += (y - el.y) * k; } if (el.way !== way) { el.way = way; el.p.dataset.way = way; }
  }
  // Two of them are never on top of each other. The older one goes up.
  const settle = (k) => { const l = [...up]; for (const el of l) place(el, k); for (let i = l.length - 2; i >= 0; i--) for (let j = l.length - 1; j > i; j--) { const [a, b] = [l[i], l[j]]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 6 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + 6) { a.y = b.y - (a.h + b.h) / 2 - 7; if (a.y - a.h / 2 < 50) { if (flat()) drop(a); else a.y = b.y + (a.h + b.h) / 2 + 7; } } } for (const el of l) el.p.style.transform = `translate(${Math.round(el.x - el.w / 2)}px, ${Math.round(el.y - el.h / 2)}px)`; };
  const answer = (i) => { if (!asking || now?.ask !== asking.q) return; const q = asking; asking = null; document.removeEventListener('keydown', q.keys, true); box.remove(); box.replaceChildren(); if (i >= 0) { E.io.record?.({ s: 'chosen', t: q.q.a[i][0] }); } const { took } = now; now = null; took(i); if (!now) go(); };
  const ask = (item) => {
    const q = item.ask; const keys = (e) => { const i = choiceOf(e) - 1; if (q.a[i] && !e.repeat && !modalOpen()) { e.preventDefault(); answer(i); } }; asking = { q, keys }; document.addEventListener('keydown', keys, true);
    box.replaceChildren(...(q.head ? [h('div.story-head', q.head)] : []), ...q.a.map(([label], i) => btn(`${coarse() ? '' : `${choiceKey(i + 1)}  `}${label}`, () => answer(i), { cls: 'pixel' }))); box.classList.toggle('wide', !!q.wide); E.root.append(box);
  };
  const go = () => {
    while (!now && list.length) {
      const q = list.shift(); if (Array.isArray(q)) { const same = last; last = null; drop(K.old); K.old = same; same?.p.classList.add('old'); now = { line: true }; last = put(q[0], q[1]); left = LONG(q[1]) * pace * (q[2] || 1); t = 0; } else if (q.wait) { now = q; left = q.wait; } else if (q.do) q.do(); else if (q.ask) { now = q; left = q.for ?? QUIET; ask(q); }
    }
    if (!now && !list.length) { if (then) { const f = then; then = null; f(); } }
  };
  const K = {
    old: null,
    run(l, f = null) { list.push(...l); then = f; if (!now) go(); }, cut(l) { list.unshift(...l); if (!now) go(); },
    aside(who, text) { drop(side); side = put(who, text, '.aside'); side.left = LONG(text) * pace; if (now?.line) left += side.left * 0.7; },
    next() { if (now?.line && t > 0.25) { skips += 1; if (skips > 3) pace = Math.max(0.72, pace - 0.04); left = 0; } else if (now?.wait && now.skip) left = 0; },
    stop() { list.length = 0; then = null; if (asking) { document.removeEventListener('keydown', asking.keys, true); asking = null; box.remove(); } now = null; for (const el of [...up]) drop(el); last = side = K.old = null; },
    quiet() { drop(K.old); K.old = null; drop(last); last = null; },
    get busy() { return !!now || list.length > 0; }, get asking() { return !!asking; }, get line() { return !!now?.line; }, get left() { return left; },
    step(dt) {
      t += dt; if (side && (side.left -= dt) <= 0) { drop(side); side = null; } if (now && (left -= dt) <= 0) { if (now.ask) { if (now.for !== Infinity) answer(-1); } else { now = null; go(); } } if (!now && !list.length && last && t > 1.2) K.quiet(); settle(1 - Math.exp(-dt * 16));
    },
  };
  const keys = (e) => { if (NEXT().includes(e.key?.toLowerCase()) && !e.repeat && !modalOpen() && !e.target.closest?.('input, textarea, select, button')) { e.preventDefault(); K.next(); } }; const click = (e) => { if (!e.button && document.pointerLockElement === E.V.cv) K.next(); };
  document.addEventListener('keydown', keys); document.addEventListener('mousedown', click); E.V.onEnd(() => { document.removeEventListener('keydown', keys); document.removeEventListener('mousedown', click); if (asking) document.removeEventListener('keydown', asking.keys, true); });
  return K;
}
