// Where the horror gets out of the game's own page (docs/khan/HORROR2.md 6–8): files that download, the
// browser's tab, the clipboard, fullscreen, and a camera that's asked for and never looked through.
//
//   outside.file('Rule One.txt', text)     outside.picture('church.png', canvas)
//   outside.camera() → 'yes' | 'no' | 'none'
//   outside.tab({ title, away, icon })     title: now · away: while they're on another tab · icon: 'light' | null
//   outside.clip(line | null)              what copying text from the page gives them
//   outside.fullscreen() / leaveFullscreen()
//   outside.stop()                         everything back
//
// OPTIONS → Gentler horror turns all of it off, except fullscreen.
import { modalOpen } from '../dom.js';

const gentle = () => document.body.classList.contains('gentle');

// ── files ── Plain text and pictures only, and only ever a download the browser itself handles.
const clean = (name, ext) => `${String(name).replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[^\p{L}\p{N} .,’'()-]/gu, '').replace(/^[. ]+|[. ]+$/g, '').slice(0, 60) || 'untitled'}.${ext}`;
function send(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name, rel: 'noopener' });
  a.style.display = 'none';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
function file(name, text) {
  if (gentle()) return false;
  // \r\n: Notepad on an old Windows shows anything else as one line.
  send(clean(name, 'txt'), new Blob([String(text).replace(/\r?\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }));
  return true;
}
function picture(name, canvas) {
  if (gentle()) return Promise.resolve(false);
  return new Promise((resolve) => {
    try { canvas.toBlob((b) => { if (b) send(clean(name, 'png'), b); resolve(!!b); }, 'image/png'); } catch { resolve(false); }
  });
}

// ── the camera ── The browser asks. Whatever they say, the camera is off again before a frame is drawn:
// the stream is never given to a video, a canvas, a recorder or a variable that outlives this function.
function camera(wait = 25000) {
  if (gentle() || !navigator.mediaDevices?.getUserMedia) return Promise.resolve('none');
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve('none'), wait); // the question was left standing
    navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(
      (stream) => { for (const t of stream.getTracks()) t.stop(); clearTimeout(timer); resolve('yes'); },
      (e) => { clearTimeout(timer); resolve(/NotAllowed|Security/.test(e?.name) ? 'no' : 'none'); },
    );
  });
}

// ── the tab ──
let base = null;                 // the tab's own title, while it's changed
let now = { title: null, away: null };
let iconEl = null;
const show = () => { const t = document.hidden ? now.away || now.title : now.title; document.title = t || base; };
function icon(kind) {
  if (!kind && !iconEl) return;
  const c = document.createElement('canvas'); c.width = c.height = 32;
  if (kind) {
    const g = c.getContext('2d');
    const r = g.createRadialGradient(16, 16, 1, 16, 16, 13);
    r.addColorStop(0, '#fffbe0'); r.addColorStop(0.35, '#fff07a'); r.addColorStop(1, 'rgba(255,240,122,0)');
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  }
  iconEl ||= document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon', type: 'image/png' }));
  iconEl.href = c.toDataURL('image/png');
}
function tab(o) {
  const { title = null, away = null, icon: kind } = o || {};
  if (gentle() || (!title && !away)) { now = { title: null, away: null }; if (base != null) { document.title = base; base = null; } icon(null); return; }
  base ??= document.title;
  now = { title, away };
  if (kind !== undefined) icon(kind);
  show();
}
document.addEventListener('visibilitychange', () => { if (base != null) show(); });

// ── copy and paste ──
let clipLine = null;
document.addEventListener('copy', (e) => {
  if (!clipLine || gentle() || modalOpen()) return;                       // SAVE's export code is in a window
  if (e.target?.closest?.('textarea, input, #modal-root')) return;
  if (!String(window.getSelection?.() || '').trim() || !e.clipboardData) return;
  e.clipboardData.setData('text/plain', clipLine);
  e.preventDefault();
});

// ── fullscreen ── Needs a click of theirs first. Esc always leaves.
let full = false;
async function fullscreen() {
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); full = true; return true; } catch { return false; }
}
async function leaveFullscreen() {
  full = false;
  try { if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* it's gone already */ }
}

export const outside = {
  file, picture, camera, tab, fullscreen, leaveFullscreen,
  clip(line) { clipLine = line && !gentle() ? String(line) : null; },
  get tabOn() { return base != null; },
  stop() { tab(); clipLine = null; if (full) leaveFullscreen(); },
};
