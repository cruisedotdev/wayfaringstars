// The report on the counselor's desk (docs/khan/HORROR16.md 2): a page that she scrolls, and it's about her. All of its text is in
// content/paths/agnes_khan/horror/report.js. It isn't 3D.
//
//   reportWidget(io, { gentle })   it's open until she puts it down. It resolves to { lines, secs }
//   noted(widgets)                 puts a stopwatch on some of the horror's places, and keeps what they hand back in kh.hor.noted, for the report
//
// The top of it is made out of the save. It looks as if it stops there, and there's nothing under it, and when she goes on
// scrolling the next line is written right where she's reading. There's no last one. The lines are put in pages of a few at a time, and a
// page that's far away keeps its height and loses its lines until she comes back to it, so it doesn't get any slower. Nothing
// above her ever changes its height, so nothing jumps.
//
// Everything in here only reads the page itself: how far it's scrolled, for how long, and if it's out of sight. None of it is kept
// afterwards.
import { h, clear, win, btn } from '../dom.js';
import { stage } from './nights.js';
import { drone } from './drone.js';
import { gentle } from './view.js';
import { hor } from '../../content/paths/agnes_khan/horror_mech.js';
import { reportOf, leftOver, liveLines, WAITING, LAST } from '../../content/paths/agnes_khan/horror/report.js';

const AT = 0.6;      // how far down the sheet she's reading, once it's scrolled that far
const PAGE = 20;     // lines to a page
const ROOM = 900;    // how far she can scroll past the last line at once (px). It's all written by the time she's stopped

export function reportWidget(io, spec = {}) {
  return new Promise((resolve) => {
    const soft = spec.gentle ?? gentle(); const game = io.game; const root = stage(io, 'report'); drone.set(null, 2);
    const roll = h('div.report-roll'); const foot = h('div.report-foot', { 'aria-hidden': 'true' });
    const sheet = h('div.report-sheet', { tabindex: '0', role: 'region', 'aria-label': 'The report' }, roll, foot); const down = btn('PUT IT DOWN', () => end(), { cls: 'pixel' });
    root.append(win('STUDENT REPORT', [sheet, h('div.actions', down)]));

    // ── the lines ──
    const all = []; const pages = []; let count = 0; let over = false;
    const draw = (l) => (l.h ? h('h3.report-h', l.h) : h(`p.report-l${l.wait ? '.wait' : ''}`, l.t));
    function add(l) {
      if (!l.h) { count += 1; l.n = count; } l.i = all.length; l.s = 0; all.push(l); let P = pages.at(-1);
      if (!P || P.to - P.from >= PAGE || (l.now && !P.now)) { if (P?.now) P.el.removeAttribute('aria-live'); P = { from: l.i, to: l.i, now: !!l.now, on: true, el: h(`div.report-page${l.now ? '.now' : ''}`, l.now ? { 'aria-live': 'polite' } : {}) }; pages.push(P); roll.append(P.el); }
      P.to = l.i + 1; l.el = draw(l); P.el.append(l.el); return l;
    }
    const told = reportOf(game); for (const l of told) add(l); if (soft) add({ t: LAST });
    const next = soft ? null : liveLines({ left: leftOver(game, told), picked: spec.picked || 0 });

    // ── where she is ──
    const t0 = performance.now(); let was = t0; let last = t0; let H = 0; let cur = all[0]; let top = -1; let moved = t0; let best = 0; let gone = null; let ups = 0; let paused = 0; let waited = 0; let away = 0; let hid = 0; let begun = false; let back = null;
    const size = () => { H = sheet.clientHeight; foot.style.height = `${Math.round(H * (1 - AT) + (soft ? 0 : ROOM))}px`; };
    const eye = () => { const y = sheet.scrollTop; return y + Math.min(H * AT, y * 1.6 + 26); };
    const bottom = () => roll.offsetTop + roll.offsetHeight;
    function lineAt(y) {
      let a = 0; let b = pages.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (pages[m].el.offsetTop <= y) a = m; else b = m - 1; } const P = pages[a]; if (!P?.on) return null;
      let got = all[P.from]; for (let i = P.from; i < P.to && all[i].el.offsetTop <= y; i++) got = all[i]; return got;
    }
    // The pages that are near have their lines in them, and the others are only as tall as they were.
    function tidy() {
      const y = sheet.scrollTop; for (const P of pages) {
        const from = P.el.offsetTop; const tall = P.el.offsetHeight; const near = from < y + H * 2.5 && from + tall > y - H * 1.5; const far = from > y + H * 4 || from + tall < y - H * 3;
        if (P.on && far && P !== pages.at(-1)) { P.on = false; P.el.style.height = `${tall}px`; for (let i = P.from; i < P.to; i++) all[i].el = null; clear(P.el); }
        else if (!P.on && near) { P.on = true; for (let i = P.from; i < P.to; i++) P.el.append(all[i].el = draw(all[i])); P.el.style.height = ''; }
      }
    }
    const parts = () => { const l = []; for (const x of all) { if (x.now) break; if (x.h) l.push({ h: x.h, s: 0, n: 0 }); else if (l.length) { l.at(-1).s += x.s; l.at(-1).n += 1; } } return l; };
    const slowest = () => { let m = null; for (const x of all) if (x.t && !x.wait && x.s > (m?.s || 0)) m = x; return m; };
    function write(now, batch, more = {}) {
      const slow = slowest(); const t = next({ n: count + 1, dt: (now - last) / 1000, all: (now - t0) / 1000, alone: (now - t0) / 1000 + (spec.picked || 0), batch, ups, slow: slow && { t: slow.t, s: slow.s, n: slow.n }, parts: parts(), ...more });
      last = now; return add({ t, now: true });
    }
    // She's scrolled past the end of it, so there's more.
    function on(now) {
      const y = eye(); let end = bottom(); if (y < end + 6) return; if (!begun) { begun = true; back = null; paused = away = 0; add({ h: 'TODAY', now: true }); end = bottom(); }
      const tall = all.at(-1).now && all.at(-1).t ? Math.max(24, all.at(-1).el.offsetHeight + 60) : 88; let n = Math.min(40, Math.max(1, Math.ceil((y - end) / tall))); const batch = n; let more = {};
      if (away > 2) more = { away }; else if (back) more = { back }; else if (paused >= 4) more = { idle: paused }; away = 0; back = null; paused = 0; waited = 0;
      while (n-- > 0) { write(now, batch, more); more = {}; if (bottom() > y) break; }
    }
    function step() {
      if (over || !sheet.isConnected) return; requestAnimationFrame(step); const now = performance.now(); const dt = Math.min(1, (now - was) / 1000); was = now; if (document.hidden) return;
      const y = sheet.scrollTop; const go = Math.abs(y - top) > 0.5;
      if (go) {
        const still = (now - moved) / 1000; if (top >= 0 && still > paused) paused = still; moved = now; top = y; if (next) on(now); tidy(); const l = lineAt(eye()); if (l && l !== cur) { cur?.el?.classList.remove('at'); cur = l; } cur?.el?.classList.add('at');
        // Back up, and down again.
        if (cur.i > best) best = cur.i; if (!gone && cur.n && best - cur.i >= 5) { gone = { at: now, to: cur.n, i: cur.i }; ups += 1; } else if (gone) { if (cur.n && cur.i < gone.i) { gone.i = cur.i; gone.to = cur.n; } if (cur.i >= best - 1) { back = { to: gone.to, s: (now - gone.at) / 1000 }; gone = null; } }
      } else if (cur?.t) cur.s += dt;
      // She's stopped, and it goes on without her for a bit.
      const quiet = (now - moved) / 1000; if (next && begun && !gone && waited < WAITING.length && quiet >= WAITING[waited][0] && all.at(-1).el.offsetTop + all.at(-1).el.offsetHeight < sheet.scrollTop + H - 34) { add({ t: WAITING[waited][1](cur.n || count), now: true, wait: true }); waited += 1; }
    }
    const hide = () => { if (document.hidden) hid = performance.now(); else if (hid) { away += (performance.now() - hid) / 1000; moved += performance.now() - hid; was = performance.now(); hid = 0; } };
    const fit = new ResizeObserver(() => size()); fit.observe(sheet); document.addEventListener('visibilitychange', hide);
    function end() { if (over) return; over = true; fit.disconnect(); document.removeEventListener('visibilitychange', hide); clear(io.stage); resolve({ lines: count, secs: Math.round((performance.now() - t0) / 1000) }); }
    size(); sheet.scrollTop = 0; sheet.focus({ preventScroll: true }); requestAnimationFrame(step);
    if (window.WFS?.test) window.WFS.report = { sheet, all, pages, eye, end, get cur() { return cur; }, get count() { return count; }, get full() { return pages.filter((P) => P.on).length; } };
  });
}

// ── what it knows ──
// The tapes, her own room in the evening, race day and the race on her own: how long she was in there, what she looked at, and what the place
// handed back. It goes in the save, and only the report reads it, so it stops once she's had the report.
const KEEP = { tapenight: ['right', 'asked', 'late'], evening: ['filled'], late: ['broke'], norace: ['looks'] };
export function noted(widgets) {
  for (const [w, keys] of Object.entries(KEEP)) {
    const play = widgets[w]; if (!play) continue;
    widgets[w] = async (io, spec, ...rest) => {
      const on = io?.game && !hor(io.game).days?.includes('form'); if (!on) return play(io, spec, ...rest); const looked = []; let s = 0; let was = performance.now(); let sees = null;
      // Only the time that she can see it, and none of the time that it's loading.
      const tick = setInterval(() => { const n = performance.now(); if (!document.hidden && !document.querySelector('.kg')) s += Math.min(1, (n - was) / 1000); was = n; }, 250);
      // The rooms read one of these when she looks at that thing. The version in words reads all of them at once, and that doesn't count.
      if (spec?.sees) { sees = {}; for (const k of Object.keys(spec.sees)) Object.defineProperty(sees, k, { enumerable: true, get() { looked.push([k, performance.now()]); return spec.sees[k]; } }); }
      try {
        const res = await play(io, sees ? { ...spec, sees } : spec, ...rest);
        try {
          const H = hor(io.game); const at = looked.filter(([k, t], i) => !looked.some(([q, u], j) => j !== i && q !== k && Math.abs(u - t) < 5)).map((x) => x[0]); const one = { w, n: H.night + 1, s: Math.round(s * 10) / 10, at: [...new Set(at)] };
          for (const k of keys) if (res?.[k] != null) one[k] = res[k]; H.noted = [...(H.noted || []).filter((q) => q.w !== w || q.n !== one.n), one].slice(-20);
        } catch { /* the report's shorter, then */ }
        return res;
      } finally { clearInterval(tick); }
    };
  }
  return widgets;
}
