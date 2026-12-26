// The training tapes (content/paths/agnes_khan/horror/tapes.js has what's on them). A tape runs at its own
// speed: a woman reads each page out, the caption's always there, and nothing you press moves it on. It waits
// while the tab's hidden or a window's open. If you left the tab, it goes back a little and says so.
//
//   tapeWidget(io, { no, title, pages, seen, bot }) → { right, asked, late, backs }
//     on: { root, asks, page(i), lit }: it plays in root, on a television in a room, and the answers go in asks, on the player's own screen (tapenight.js). lit is how bright the screen is (shine.js)
//   voice.play(id) → seconds      one recorded line, anywhere (night 4 uses it)
import { h, clear, btn, modalOpen } from '../dom.js';
import { sfx } from '../sfx.js';
import { drone } from './drone.js';
import { snd } from './snd.js';
import { reel, BULGE } from './reel.js';
import { shine, PLAIN } from './shine.js';
import { knows } from './knows.js';
import { outside } from './outside.js';
import { stage, keys } from './nights.js';
import { still } from './shimmer.js';
import { hor } from '../../content/paths/agnes_khan/horror_mech.js';
import { CLIPS } from '../../content/paths/agnes_khan/horror/voice_index.js';
import { LINES, DAYS, BROWSERS, SYSTEMS, CARDS } from '../../content/paths/agnes_khan/horror/tapes.js';

const gentle = () => document.body.classList.contains('gentle');
// Which career first watched each tape (localStorage). In a later one, some of the lines aren't the same.
const KEY = 'wfs.tapes';
function seenBefore(no, seed) {
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); const was = o[no] != null && o[no] !== seed; if (o[no] == null) { o[no] = seed; localStorage.setItem(KEY, JSON.stringify(o)); } return was; } catch { return false; }
}
let full = false; // they asked for the whole screen, on the first tape
const SECS = 12; // to answer a question (three times that in Gentler horror)

// ───────────────────────── her voice ─────────────────────────
const files = {};
function load(name) {
  const out = sfx.out();
  if (!out) return null;
  return (files[name] ||= fetch(new URL(`../../../assets/horror/${name}.mp3`, import.meta.url))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => out.ctx.decodeAudioData(b))
    .catch(() => { delete files[name]; return null; }));
}
let playing = [];
export const voice = {
  ready(...ids) { return Promise.all([...new Set(ids.map((id) => CLIPS[id]?.[0]).filter(Boolean))].map(load)); },
  // How long a line takes, whether or not it can be heard.
  secs: (id) => CLIPS[id]?.[2] ?? 0,
  // v: loudness · rate: speed and pitch · cut: stop at this share of the line · pan · far: through a door · tag: for fade()
  async play(id, { v = 1, rate = 1, cut = 1, pan = 0, far = false, tag = null } = {}) {
    const c = CLIPS[id];
    if (!c) return 0;
    const secs = (c[2] * cut) / rate;
    const buf = await load(c[0]);
    const out = sfx.out();
    if (!buf || !out || tag?.off) return secs;
    const { ctx, bus } = out;
    const s = ctx.createBufferSource(); const g = ctx.createGain(); s.vol = g; s.tag = tag;
    s.buffer = buf; s.playbackRate.value = rate; g.gain.value = v * 0.95;
    let last = s;
    if (far) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; last.connect(f); last = f; }
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; last.connect(p); last = p; }
    last.connect(g).connect(bus);
    s.start(0, c[1], c[2] * cut);
    playing.push(s);
    s.onended = () => { playing = playing.filter((x) => x !== s); };
    return secs;
  },
  // Whatever was started with this tag dies away, or never starts, if its file's still on the way.
  fade(secs = 0.5, tag = {}) { tag.off = true; for (const s of playing) if (s.tag === tag) { try { const t = s.context.currentTime; s.vol.gain.cancelScheduledValues(t); s.vol.gain.setTargetAtTime(0.0001, t, secs / 4); s.stop(t + secs + 0.05); } catch { /* over already */ } } },
  stop() { for (const s of playing) { try { s.stop(); } catch { /* over already */ } } playing = []; },
};

// ───────────────────────── lines about whoever's watching ─────────────────────────
// → { t: caption, ids: clips to say, one after the other } or null: nothing certain to say, so nothing's said.
const num = (n) => `w.${Math.max(1, Math.min(60, n))}`;
const count = (n) => (n > 60 ? ['w.more', 'w.60'] : [num(n)]);
export const DYN = {
  clock() {
    const { h12, min, ampm } = knows.time();
    return { t: `It is ${h12}:${String(min).padStart(2, '0')} ${ampm}`, ids: ['w.is', num(h12), min === 0 ? 'w.00' : min < 10 ? `w.0${min}` : num(min), ampm === 'A.M.' ? 'w.am' : 'w.pm'] };
  },
  weekday() {
    const d = new Date().getDay(); const day = DAYS[d]; const prev = DAYS[(d + 6) % 7];
    return { t: `Today is ${day}. A friend might tell you that it’s ${prev}.`, ids: ['w.today', `w.${day}`, '2.d', `w.${prev}`] };
  },
  asleep: () => (knows.time().late ? { t: LINES['4.d'].t, ids: ['4.d'] } : { t: LINES['4.d2'].t, ids: ['4.d2'] }),
  took: (st) => (st.took ? { t: `You took ${st.took} second${st.took === 1 ? '' : 's'} to answer that.`, ids: ['w.took', num(st.took), 'w.sec', 'w.ans'] } : null),
  here() {
    const m = Math.floor(knows.habits().session / 60000);
    if (m < 2) return null;
    const hr = Math.floor(m / 60);
    return hr ? { t: `You have been here for more than ${hr} hour${hr === 1 ? '' : 's'}.`, ids: ['4.e', 'w.more', num(hr), hr === 1 ? 'w.hr1' : 'w.hr'] }
      : { t: `You have been here for ${m} minutes.`, ids: ['4.e', num(m), 'w.min'] };
  },
  away() {
    const n = knows.habits().left;
    return n ? { t: `You have looked away ${n > 60 ? 'more than 60' : n} time${n === 1 ? '' : 's'}.`, ids: ['4.f', ...count(n), n === 1 ? 'w.time' : 'w.times'] } : { t: LINES['4.f0'].t, ids: ['4.f0'] };
  },
  browser() {
    const { browser, os } = knows.machine();
    if (!BROWSERS.includes(browser)) return null;
    const on = SYSTEMS[os];
    return { t: `You’re watching this in ${browser}${on ? `, on ${on}` : ''}.`, ids: ['w.in', `w.${browser}`, ...(on ? ['w.on', on === 'a Mac' ? 'w.amac' : on === 'a phone' ? 'w.phone' : `w.${on}`] : [])] };
  },
  card() {
    const { gpu, brand } = knows.machine();
    return gpu && CARDS.includes(brand) ? { t: `It’s using ${gpu}.`, ids: ['w.card', `w.${brand}`] } : null;
  },
};

// ───────────────────────── the set ─────────────────────────
// The glass bulges, so everything on it does. The pictures do it in their own shader (gl.js fx.bulge). The words
// are pushed around by a map made here once: how far each point has to look toward the middle. Safari can't do
// that part, and gets the shape of the screen without it.
const NS = 'http://www.w3.org/2000/svg'; const TALL = 0.58; let map = null; // how tall the screen is for its width
function glass() {
  const el = document.createElementNS(NS, 'svg'); el.setAttribute('class', 'tape-defs'); el.setAttribute('aria-hidden', 'true');
  if (!map) {
    const [w, hh] = [192, 120]; const c = h('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'); const im = g.createImageData(w, hh);
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const [a, b] = [(x + 0.5) / w * 2 - 1, (y + 0.5) / hh * 2 - 1]; const k = a * a + b * b - 1; im.data.set([128 + 127 * a * k, 128 + 127 * b * k * TALL, 128, 255], (y * w + x) * 4); }
    g.putImageData(im, 0, 0); map = c.toDataURL();
  }
  el.innerHTML = `<defs><clipPath id="tapeShape" clipPathUnits="objectBoundingBox"><path d="M.036 .04Q.5 .002 .964 .04Q.981 .042 .984 .068Q1 .5 .984 .932Q.981 .958 .964 .96Q.5 .998 .036 .96Q.019 .958 .016 .932Q0 .5 .016 .068Q.019 .042 .036 .04Z"/></clipPath><filter id="tapeBulge" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feImage href="${map}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  return el;
}
const bends = () => !/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
// Nobody can hear it: the game's sound is off, or it hasn't got any.
const unheard = () => !sfx.out();
function doorFigure() {
  const c = h('canvas.tape-fig', { role: 'img', 'aria-label': 'Somebody standing at a door.' });
  c.width = 120; c.height = 80;
  const g = c.getContext('2d');
  g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, 120, 80); g.strokeStyle = '#444'; g.strokeRect(36.5, 6.5, 48, 68); g.fillStyle = '#444'; g.fillRect(0, 74, 120, 1); g.fillRect(78, 42, 3, 3);
  g.fillStyle = '#000'; g.fillRect(50, 20, 18, 56);
  return c;
}
function staticNoise() {
  const c = h('canvas.tape-noise', { 'aria-hidden': 'true' });
  c.width = 128; c.height = 80;
  const g = c.getContext('2d');
  const draw = () => {
    if (!c.isConnected) { clearInterval(iv); return; }
    const im = g.createImageData(128, 80);
    for (let i = 0; i < 128 * 80; i++) { const v = Math.random() < 0.38 ? 170 : 8; im.data.set([v, v, v, 255], i * 4); }
    g.putImageData(im, 0, 0);
  };
  const iv = setInterval(draw, 90);
  setTimeout(draw, 0);
  return c;
}

// The bottom edge of the picture, where the heads change over: a few lines of it that never sit right.
function headNoise() {
  const c = h('canvas.tape-head', { 'aria-hidden': 'true' }); c.width = 260; c.height = 5; const g = c.getContext('2d');
  const draw = () => { g.clearRect(0, 0, 260, 5); for (let y = 0; y < 5; y++) for (let x = Math.random() * 30; x < 260;) { const w = 1 + Math.random() ** 3 * 26; if (Math.random() < 0.2 + y * 0.08) { g.fillStyle = `rgba(214,226,255,${0.2 + Math.random() * 0.6})`; g.fillRect(x, y, w, 1); } x += w + Math.random() * 9; } };
  draw(); if (!still()) { const iv = setInterval(() => { if (c.isConnected) draw(); else clearInterval(iv); }, 170); }
  return c;
}

// How each tape starts: the crest and the jingle. It's the same recording every time, and it's in worse shape
// every time. rate: how fast it runs · sag: how far that drops by the end · cut: seconds, and then it stops
const OPENERS = { 1: { rate: 1, sag: 0, secs: 11.4 }, 2: { rate: 0.93, sag: 0.03, secs: 6.6, cut: true }, 3: { rate: 0.84, sag: 0.34, secs: 9 }, 4: { rate: 0, sag: 0, secs: 5 } };
async function jingle(o) {
  if (!o.rate) return; const buf = await load('jingle'); const out = sfx.out(); if (!buf || !out || o.tag?.off) return;
  const { ctx, bus } = out; const s = ctx.createBufferSource(); const g = ctx.createGain(); const t = ctx.currentTime; s.buffer = buf; s.playbackRate.setValueAtTime(o.rate, t); if (o.sag) s.playbackRate.linearRampToValueAtTime(o.rate - o.sag, t + o.secs); g.gain.value = 0.75; s.vol = g; s.tag = o.tag;
  // Out of something with a small speaker in it, it hasn't got a top or a bottom.
  let last = s; if (o.small) for (const [type, f] of [['highpass', 620], ['lowpass', 2300]]) { const q = ctx.createBiquadFilter(); q.type = type; q.frequency.value = f; last.connect(q); last = q; } if (o.pan && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = o.pan; last.connect(q); last = q; } if (o.v) g.gain.value = o.v;
  last.connect(g).connect(bus); s.start(0); s.stop(t + o.secs); playing.push(s); s.onended = () => { playing = playing.filter((x) => x !== s); };
}
// The other places that it turns up in (docs/khan/HORROR7.md), and there's less of it in each: Flora's call, the empty canteen, the
// counselor's phone, a kitchen in the fog, and then it's Khan who's humming it.
const PLACES = [{ rate: 1, sag: 0, secs: 6.2, v: 0.5 }, { rate: 0.9, sag: 0.04, secs: 6.8, v: 0.34 }, { rate: 0.96, sag: 0, secs: 2.9, v: 0.42 }, { rate: 0.76, sag: 0.1, secs: 5, v: 0.4 }, { rate: 0.58, sag: 0.2, secs: 3.2, v: 0.22 }];
voice.jingle = (n = 1, more = {}) => jingle({ ...PLACES[Math.max(0, Math.min(PLACES.length, n) - 1)], small: true, ...more });

export async function tapeWidget(io, spec) {
  const on = spec.on || null; const root = on ? on.root : stage(io, 'tape');
  const seen = spec.seen ?? seenBefore(spec.no, io.game ? hor(io.game).run : 0);
  const screen = h('div.tape-screen');
  const pic = h('div.tape-pic');
  const words = h('div.tape-words', { 'aria-live': 'polite' });
  const state = h('span', 'PLAY ▶'); const osd = h('span', '0:00:00');
  const layer = h('div.tape-layer', words, h('div.tape-osd', state, h('span', `TAPE ${spec.no}`), osd)); const defs = glass();
  screen.append(pic, layer, headNoise());
  if (bends()) { const f = defs.querySelector('feDisplacementMap'); const fit = () => { const { width } = layer.getBoundingClientRect(); if (width) f.setAttribute('scale', String(Math.round(width * BULGE))); }; const ro = new ResizeObserver(fit); ro.observe(layer); layer.classList.add('bends'); setTimeout(fit, 0); }
  root.append(defs, screen);

  const alive = () => root.isConnected;
  const held = () => document.hidden || modalOpen();
  const st = { right: 0, asked: 0, late: 0, took: 0, ran: 0 };
  let left = false; let backs = 0;
  const onHide = () => { if (document.hidden) { left = true; voice.stop(); } };
  document.addEventListener('visibilitychange', onHide);

  // Time that only passes while somebody's watching. → false if it was interrupted.
  const wait = async (secs, stopIf = () => false) => {
    let t = 0; let last = performance.now();
    while (t < secs * 1000) {
      await new Promise((r) => setTimeout(r, 40));
      if (!alive() || stopIf()) return true;
      const now = performance.now();
      if (held()) { voice.stop(); state.textContent = 'PAUSE ❚❚'; while (held() && alive()) await new Promise((r) => setTimeout(r, 120)); return false; }
      t += now - last; st.ran += now - last; last = now;
      const s = Math.floor(st.ran / 1000);
      osd.textContent = `0:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }
    return true;
  };
  // Says these clips in order. A line that's off the end of a sleeve still takes its time.
  const speak = async (ids, opts = {}) => {
    for (const id of ids) {
      const secs = await voice.play(id, opts);
      if (!(await wait(Math.max(0.3, secs - (id.startsWith('w.') ? 0.06 : 0))))) return false;
    }
    return true;
  };

  let film = null; let filmKey = ''; const lit = on?.lit || {}; const BLUE = 0.3; PLAIN(lit, BLUE, 1);
  const show = (r) => {
    const key = r ? JSON.stringify(r) : '';
    if (key === filmKey) return;
    // The same place, filmed a moment later: carry on from there.
    if (film && r && film.place === r.place && film.set) { film.set({ move: 'still', figure: null, ...r }); filmKey = key; return; }
    film?.stop(); film = null; filmKey = key; clear(pic);
    screen.classList.toggle('film', !!r); if (!r) { PLAIN(lit, BLUE, 1); return; }
    const cv = h('canvas.tape-cv', { role: 'img', 'aria-label': r.figure ? 'Somebody’s standing at a door.' : 'A dark place with nobody in it.' });
    const S = shine(lit); pic.append(cv, S.el);
    const f = reel(cv, { ...r, drawn: S.take });
    if (f) { film = f; film.place = r.place; film.start(); } else { clear(pic); if (r.figure || r.place === 'door') pic.append(doorFigure()); }
  };

  // What she's saying, for somebody who can't hear that it isn't what's written.
  const heard = (id) => { if (LINES[id]?.heard && unheard()) words.append(h('div.tape-heard', `Her voice: ${LINES[id].heard}`)); };

  // The question: she reads it and both answers, then there's a line running out.
  const ask = async (p) => {
    let got = null;
    const list = ['a', 'b'].map((k, i) => btn(h('span', h('span.k', String(i + 1)), LINES[p[k]].t), () => { got ??= k; }, { cls: 'tape-a' }));
    const onKey = (e) => { if (modalOpen() || e.repeat || !['1', '2'].includes(e.key)) return; e.preventDefault(); list[e.key - 1].click(); };
    document.addEventListener('keydown', onKey);
    const fill = h('i'); const bar = h('div.tape-time', { 'aria-hidden': 'true' }, fill);
    if (on) { words.append(h('div.tape-t', LINES[p.v].t)); on.asks.show(list, bar); } else words.append(h('div.tape-t', LINES[p.v].t), h('div.tape-as', list), bar); heard(p.v);
    const done = () => got != null;
    const began = performance.now();
    for (const [i, id] of [p.v, p.a, p.b].entries()) {
      if (done()) break;
      list.forEach((b, j) => b.classList.toggle('said', i === j + 1));
      await wait(Math.max(0.3, await voice.play(id)) + 0.15, done);
    }
    list.forEach((b) => b.classList.remove('said'));
    const secs = SECS * (gentle() ? 3 : 1);
    let t = 0;
    while (!done() && t < secs && alive()) { await wait(0.1, done); t += 0.1; fill.style.width = `${Math.min(100, (t / secs) * 100)}%`; if (t > secs - 4 && Math.round(t * 10) % 10 === 0) snd.play('switch', { v: 0.4 }); }
    document.removeEventListener('keydown', onKey); on?.asks.hide();
    voice.stop();
    st.asked += 1;
    st.took = Math.min(60, Math.max(1, Math.round((performance.now() - began) / 1000)));
    clear(words);
    if (!alive()) return;
    if (!done()) {
      // They answer for you, they're pleased about it, and it's the wrong one.
      st.late += 1; st.took = 0;
      const second = p.right === 'a';
      words.append(h('div.tape-t', LINES[second ? 'late2' : 'late1'].t), h('div.tape-as.took', h('div.tape-took', LINES[p[second ? 'b' : 'a']].t)));
      await speak([second ? 'late2' : 'late1']);
      await wait(0.6);
      return;
    }
    const ok = got === p.right;
    if (ok) st.right += 1;
    const line = ok ? p.yes || 'ok' : p.no || 'no';
    sfx.play(ok !== !!p.theirs ? 'checkOk' : 'checkFail');
    words.append(h('div.tape-card.small', LINES[line].t)); heard(line);
    await speak([line]);
    await wait(0.5);
  };

  const page = async (p) => {
    clear(words);
    // Nobody's in the picture, and somebody's right next to the microphone.
    if (p.breath) {
      show(p.reel); drone.cut(); const say = h('div.tape-t', '(breathing)'); words.append(say);
      load('breath').then((buf) => { const out = sfx.out(); if (!buf || !out || !alive()) return; const s = out.ctx.createBufferSource(); const g = out.ctx.createGain(); g.gain.value = 0.4; s.buffer = buf; s.vol = g; s.connect(g).connect(out.bus); s.start(0); g.gain.setTargetAtTime(0, out.ctx.currentTime + 6.5, 0.6); playing.push(s); s.onended = () => { playing = playing.filter((x) => x !== s); }; });
      const ok = await wait(p.breath); voice.stop(); drone.set('tape', 2); return ok;
    }
    if (p.static) {
      show(null);
      if (gentle()) return true;
      screen.classList.add('film'); PLAIN(lit, 0.34); pic.append(staticNoise()); snd.play('glitch', { v: p.static > 1000 ? 0.7 : 0.35 });
      const ok = await wait(p.static / 1000); clear(pic); filmKey = ''; screen.classList.remove('film'); PLAIN(lit, BLUE, 1);
      return ok;
    }
    // Titles and questions are on the blue. Between those, whatever was being filmed stays up.
    if (p.reel || p.card || p.q) show(p.reel || null);
    if (p.q) { await ask(p); return true; }
    const d = p.dyn ? DYN[p.dyn](st) : null;
    if (p.dyn && !d) return true;
    const id = p.again && seen ? p.again : p.v;
    if (p.card) { words.append(h('div.tape-card', p.card), ...(p.sub ? [h('div.tape-sub', p.sub)] : [])); }
    else words.append(h('div.tape-t', d ? d.t : p.t && id === p.v ? p.t : LINES[id].t));
    if (id) heard(id);
    const ok = d ? await speak(d.ids) : await speak([id], { cut: p.cut || 1 });
    if (!ok) return false;
    if (p.cut) return true;
    if (p.knock) { snd.knock(p.knock, { v: 1 }); snd.knock(p.knock, { v: 0.9, at: 1.7, pan: 0.7 }); await wait(2.6); }
    return wait(p.hold ?? 0.75);
  };

  const all = spec.pages.flatMap((p) => [p.v, p.again, p.a, p.b, p.yes, p.no]).filter(Boolean);
  // The first one's put in by hand, and that's when they can give it the whole screen (Esc always leaves).
  if (spec.no === 1 && !on) {
    state.textContent = 'STOP ■';
    await new Promise((go) => {
      const play = (big) => { off(); full = big; clear(words); go(); };
      const list = [btn('PLAY', () => play(false), { cls: 'pixel' }), ...(document.fullscreenEnabled ? [btn('PLAY IN FULLSCREEN', () => play(true), { cls: 'pixel' })] : [])];
      const off = keys(() => list);
      words.append(h('div.tape-card.small', 'TAPE 1'), h('div.tape-as.start', list));
    });
    state.textContent = 'PLAY ▶';
  }
  if (full && !on) await outside.fullscreen();
  drone.set('tape', 1.5);
  if (!on) snd.play('tapeIn');
  await Promise.race([voice.ready(...all, 'ok', 'w.is'), new Promise((r) => setTimeout(r, 2500))]);
  await wait(0.9);
  // The crest, and the tune that goes with it. Somebody who's seen this tape in another career gets less of it.
  const O = OPENERS[spec.no] || OPENERS[1]; const crest = h('img.tape-crest', { src: new URL('../../../assets/horror/crest.png', import.meta.url).href, alt: 'The crest of Tracen Academy.', draggable: 'false' });
  words.append(crest, ...(spec.no < 4 ? [h('div.tape-sub', 'TRACEN ACADEMY')] : [])); if (spec.no === 3) crest.classList.add('sag'); jingle(O);
  await wait(seen ? Math.min(4, O.secs) : O.secs); voice.stop(); if (O.cut && alive()) { snd.play('switch', { v: 0.5 }); clear(words); await wait(0.5); }
  clear(words);
  for (let i = 0; i < spec.pages.length && alive(); i++) {
    on?.page?.(i); if (await page(spec.pages[i])) continue;
    // Somebody stopped it. A window over the game only pauses it; leaving the tab gets remarked on.
    if (!alive()) break;
    state.textContent = '◀◀ REW';
    if (left) {
      left = false; backs += 1;
      clear(words); show(null);
      snd.play('rewind'); await wait(1.3);
      const id = `back${Math.min(3, backs)}`;
      state.textContent = 'PLAY ▶';
      words.append(h('div.tape-t', LINES[id].t));
      await speak([id]); await wait(0.6);
      i = Math.max(-1, i - 2);
    } else { snd.play('rewind', { v: 0.6, rate: 1.4 }); await wait(0.6); i -= 1; }
    left = false;
    state.textContent = 'PLAY ▶';
  }
  film?.stop();
  document.removeEventListener('visibilitychange', onHide);
  voice.stop();
  if (full && !on) outside.leaveFullscreen();
  if (alive()) { snd.play('tapeOut'); clear(words); clear(pic); screen.classList.add('off'); PLAIN(lit, 0); await new Promise((r) => setTimeout(r, 700)); }
  io.record({ s: 'sys', t: `TRAINING TAPE ${spec.no} · ${spec.title}` });
  if (!on) clear(io.stage);
  return { right: st.right, asked: st.asked, late: st.late, backs };
}
