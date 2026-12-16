// Persistence: settings, save slots (gzip+base64 when the browser supports it), export codes, codex.
import { sfx } from './sfx.js';
const NS = 'wfs.';
export const SLOTS = 3;

// ── settings ──
const DEFAULT_SETTINGS = { textMode: 'click', autoDelay: 1400, storySize: 19, crt: true, calm: false, skipSeen: false, sfx: 0.7, music: 0.7, voices: true };
export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(NS + 'settings') || '{}') }; } catch { return { ...DEFAULT_SETTINGS }; }
}
export function saveSettings(s) { localStorage.setItem(NS + 'settings', JSON.stringify(s)); }
export function applySettings(s) {
  document.body.classList.toggle('crt', !!s.crt);
  document.body.classList.toggle('calm', !!s.calm);
  document.documentElement.style.setProperty('--story-fs', `${s.storySize}px`);
  sfx.configure(s);
}

// ── compression ──
const hasCS = typeof CompressionStream !== 'undefined';
function b64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function unb64(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function streamBytes(stream) { return new Uint8Array(await new Response(stream).arrayBuffer()); }

export async function pack(obj) {
  const json = JSON.stringify(obj);
  if (!hasCS) return 'J:' + json;
  const gz = await streamBytes(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip')));
  return 'Z:' + b64(gz);
}

export async function unpack(str) {
  str = str.trim();
  if (str.startsWith('WS1:')) str = str.slice(4);
  if (str.startsWith('J:')) return JSON.parse(str.slice(2));
  if (str.startsWith('{')) return JSON.parse(str);
  if (str.startsWith('Z:')) str = str.slice(2);
  if (!hasCS) throw new Error('This browser cannot read compressed saves.');
  const bytes = unb64(str.replace(/\s+/g, ''));
  const text = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  return JSON.parse(text);
}

// ── slots ──
export function slotMeta() {
  try { return JSON.parse(localStorage.getItem(NS + 'slots') || '{}'); } catch { return {}; }
}
function setSlotMeta(m) { localStorage.setItem(NS + 'slots', JSON.stringify(m)); }

export async function writeSlot(slot, state, meta) {
  const data = await pack(state);
  try {
    localStorage.setItem(NS + 'save.' + slot, data);
  } catch (e) {
    throw new Error('Browser storage is full. Export your save or delete a slot. (' + e.message + ')');
  }
  const all = slotMeta();
  all[slot] = { ...meta, updated: Date.now(), size: data.length };
  setSlotMeta(all);
}

export async function readSlot(slot) {
  const data = localStorage.getItem(NS + 'save.' + slot);
  if (!data) return null;
  return unpack(data);
}

export function deleteSlot(slot) {
  localStorage.removeItem(NS + 'save.' + slot);
  const all = slotMeta();
  delete all[slot];
  setSlotMeta(all);
}

export function firstFreeSlot() {
  const m = slotMeta();
  for (let i = 1; i <= SLOTS; i++) if (!m[i]) return i;
  return null;
}

export function lastSlot() {
  const m = slotMeta();
  let best = null;
  for (const [k, v] of Object.entries(m)) if (!v.ended && (!best || v.updated > m[best].updated)) best = k;
  return best;
}

export async function exportCode(state) { return 'WS1:' + (await pack(state)).replace(/^Z:/, ''); }

// ── codex: endings seen across all runs ──
export function codex() {
  try { return JSON.parse(localStorage.getItem(NS + 'codex') || '{}'); } catch { return {}; }
}
export function recordEnding(pathId, endingId, info) {
  const c = codex();
  c[pathId] ||= {};
  const prev = c[pathId][endingId];
  c[pathId][endingId] = { ...info, count: (prev?.count || 0) + 1, first: prev?.first || Date.now(), last: Date.now() };
  localStorage.setItem(NS + 'codex', JSON.stringify(c));
}
