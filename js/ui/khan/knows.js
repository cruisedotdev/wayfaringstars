// What the game can tell about the person playing it (docs/khan/HORROR2.md 5). Everything here is read on
// their own computer, for the horror's lines. None of it is ever sent anywhere, no save or setting is ever
// written, and nothing here asks for a permission.
//
//   knows.time()     { h12, min, ampm, weekday, date, text, late }          their clock
//   knows.machine()  { gpu, exact, brand, cores, screen, browser, os, battery }   null for what isn't certain
//   knows.habits()   { left, away, idle, session, total, since, wavered }   this visit, and all play time
//   knows.saves()    [{ slot, path, name, label, ended, updated }]          read only
//   knows.endings()  [{ path, name, title, tier, last }]                    read only
//
// Its own two keys are wfs.played (play time in all, ms) in localStorage and wfs.visit (this visit's counts)
// in sessionStorage.
import { slotMeta, codex } from '../store.js';

const PLAYED = 'wfs.played';
const VISIT = 'wfs.visit';
const REST = 5 * 60000;      // this long without a key or the mouse, and it's not play time any more
const STALE = 30 * 60000;    // a visit that stopped this long ago is over

const num = (v) => (Number.isFinite(+v) ? +v : 0);
const read = (box, key) => { try { return JSON.parse(box.getItem(key)); } catch { return null; } };
const write = (box, key, v) => { try { box.setItem(key, JSON.stringify(v)); } catch { /* full, or private */ } };

// ── time ──
function time() {
  const d = new Date();
  const h = d.getHours();
  const h12 = h % 12 || 12;
  const min = d.getMinutes();
  const ampm = h < 12 ? 'A.M.' : 'P.M.';
  return {
    h12, min, ampm,
    weekday: d.toLocaleDateString('en-US', { weekday: 'long' }),
    date: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    text: `${h12}:${String(min).padStart(2, '0')} ${ampm}`,
    late: h >= 23 || h < 5,
  };
}

// ── the computer ──
// The card's name out of what the browser says: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x2504) Direct3D11
// vs_5_0…)' → 'NVIDIA GeForce RTX 3060'. Firefox only gives a family ('…, or similar'), and the family can be
// the wrong model, so then it's the brand alone.
export function cardOf(raw) {
  let s = String(raw || '').trim();
  const none = { gpu: null, exact: false, brand: null };
  if (!s || /swiftshader|llvmpipe|softpipe|software|basic render|virgl|vmware|virtualbox|generic/i.test(s)) return none;
  const similar = /or similar/i.test(s);
  const angle = /^ANGLE \((.*)\)$/s.exec(s);
  if (angle) { const parts = angle[1].split(', '); s = parts[1] || parts[0]; }
  s = s.replace(/^ANGLE Metal Renderer:\s*/i, '').replace(/,?\s*or similar.*$/i, '')
    .replace(/\((R|TM|C)\)/gi, '').replace(/\s*(\(0x[0-9a-f]+\)|Direct3D|OpenGL|Vulkan|D3D|\(|\/PCIe|\/SSE).*$/i, '')
    .replace(/^Mesa\s+(DRI\s+)?/i, '').replace(/\s+/g, ' ').trim();
  const brand = /radeon/i.test(s) ? 'Radeon' : /geforce/i.test(s) ? 'GeForce' : /intel/i.test(s) ? 'Intel' : /apple/i.test(s) ? 'Apple' : null;
  const vague = similar || !/\d/.test(s);
  if (vague) return { gpu: brand, exact: false, brand };
  return { gpu: s.length > 48 ? brand : s, exact: s.length <= 48, brand };
}
let card = null;
function readCard() {
  if (card) return card;
  card = cardOf('');
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (gl) {
      let name = gl.getParameter(gl.RENDERER) || ''; // Firefox says it here, and warns about the extension
      if (/^(webkit webgl|mozilla)?$/i.test(name)) { const e = gl.getExtension('WEBGL_debug_renderer_info'); name = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; }
      card = cardOf(name);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch { /* no WebGL */ }
  return card;
}
function browserOf() {
  const brands = (navigator.userAgentData?.brands || []).map((b) => b.brand);
  for (const [k, v] of [['Brave', 'Brave'], ['Opera', 'Opera'], ['Microsoft Edge', 'Edge'], ['Google Chrome', 'Chrome']]) if (brands.includes(k)) return v;
  if (brands.length) return null;
  const ua = navigator.userAgent;
  if (/Firefox\/\d/.test(ua) && !/Seamonkey/i.test(ua)) return 'Firefox';
  if (/Edg\//.test(ua)) return 'Edge';
  if (/OPR\//.test(ua)) return 'Opera';
  if (/Chrome\//.test(ua)) return null; // it could be any of a dozen
  if (/Version\/[\d.]+.*Safari/.test(ua)) return 'Safari';
  return null;
}
function osOf() {
  const ua = navigator.userAgent;
  if (/Android/.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
  if (/CrOS/.test(ua)) return 'ChromeOS';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Mac OS X|Macintosh/.test(ua)) return navigator.maxTouchPoints > 1 ? null : 'macOS'; // an iPad says it's a Mac
  if (/Linux/.test(ua)) return 'Linux';
  return null;
}
let battery = null;
function machine() {
  return {
    ...readCard(),
    cores: navigator.hardwareConcurrency || null,
    // With zoom or a scaled desktop, these aren't the screen's own pixels any more.
    screen: window.devicePixelRatio === 1 ? `${window.screen.width}×${window.screen.height}` : null,
    browser: browserOf(), os: osOf(),
    battery: battery ? { level: Math.round(battery.level * 100), charging: !!battery.charging } : null,
  };
}

// ── how they play ──
const V = { since: Date.now(), at: Date.now(), left: 0, away: 0, idle: 0, session: 0, wavered: null };
let played = 0;
let lastMove = 0;
let hiddenAt = 0;
let lastTick = 0;
let installed = false;
let going = false;

const still = () => (document.hidden || !lastMove ? 0 : performance.now() - lastMove);
function habits() {
  return {
    left: V.left, away: V.away, idle: Math.round(Math.max(V.idle, still())), session: Math.round(V.session), total: Math.round(played),
    since: new Date(V.since).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    wavered: V.wavered,
  };
}
function moved() {
  const now = performance.now();
  if (lastMove) V.idle = Math.max(V.idle, now - lastMove);
  lastMove = now;
}
function keep() {
  V.at = Date.now();
  write(sessionStorage, VISIT, V);
  // Two tabs can be open: add to what's there, don't put this tab's own total over it.
  if (fresh > 0) { played = num(read(localStorage, PLAYED)) + fresh; fresh = 0; write(localStorage, PLAYED, Math.round(played)); }
}
let fresh = 0;
function tick() {
  const now = performance.now();
  const d = Math.min(5000, now - lastTick);
  lastTick = now;
  if (document.hidden || still() > REST) return;
  V.session += d; fresh += d; played += d;
}

// A choice (ui/webio.js): how long the pointer sat on each option, and which one they took in the end.
let over = null; // the options' texts, the ms on each, and which one it's on now
function watch(buttons, texts) {
  const w = (over = { ms: texts.map(() => 0), texts, on: -1, from: 0 });
  buttons.forEach((b, i) => {
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { w.on = i; w.from = performance.now(); } });
    b.addEventListener('pointerleave', () => { if (w.on === i) { w.ms[i] += performance.now() - w.from; w.on = -1; } });
  });
}
function chose(i) {
  const w = over; over = null;
  if (!w) return;
  if (w.on >= 0) w.ms[w.on] += performance.now() - w.from;
  let best = -1;
  w.ms.forEach((ms, k) => { if (k !== i && ms > (w.ms[best] || 0)) best = k; });
  if (best < 0 || w.ms[best] < 1500 || w.ms[best] <= w.ms[i]) return;
  const secs = Math.round(w.ms[best] / 1000);
  if (!V.wavered || secs >= V.wavered.secs) V.wavered = { from: String(w.texts[best]), to: String(w.texts[i]), secs };
}

// ── their other saves ──
const saves = () => Object.entries(slotMeta() || {}).map(([slot, m]) => ({ slot: Number(slot), path: m.pathId, name: m.name, label: m.label, ended: !!m.ended, updated: m.updated }))
  .sort((a, b) => (b.updated || 0) - (a.updated || 0));
const endings = () => Object.entries(codex() || {}).flatMap(([path, got]) => Object.entries(got || {}).map(([id, e]) => ({ path, id, name: e.name, title: e.title, tier: e.tier, last: e.last || 0 })))
  .sort((a, b) => b.last - a.last);

export const knows = {
  time, machine, habits, saves, endings, watch, chose,
  install() {
    if (installed) return;
    installed = true;
    const old = read(sessionStorage, VISIT);
    if (old && Date.now() - num(old.at) < STALE) Object.assign(V, old);
    played = num(read(localStorage, PLAYED));
    lastTick = lastMove = performance.now();
    for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel']) document.addEventListener(ev, moved, { passive: true, capture: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { tick(); moved(); hiddenAt = Date.now(); if (!going) V.left += 1; keep(); }
      else { if (hiddenAt) V.away += Date.now() - hiddenAt; hiddenAt = 0; lastTick = lastMove = performance.now(); }
    });
    // Reloading or closing the page hides it too, just before or just after this. That isn't leaving.
    window.addEventListener('pagehide', () => { going = true; if (hiddenAt && Date.now() - hiddenAt < 200) V.left = Math.max(0, V.left - 1); tick(); keep(); });
    window.addEventListener('pageshow', () => { going = false; });
    setInterval(tick, 1000);
    setInterval(keep, 15000);
    navigator.getBattery?.().then((b) => { battery = b; }).catch(() => {});
  },
};
