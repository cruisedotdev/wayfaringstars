// Persistence: settings, save slots (IndexedDB; gzip+base64 codes), export codes, codex.
import { sfx } from './sfx.js';
import { openDB, storageError } from './db.js';
import { configureKeys } from './keys.js';
const NS = 'wfs.';

// ── settings ──
const DEFAULT_SETTINGS = { textMode: 'click', autoDelay: 1400, storySize: 19, crt: true, calm: false, skipSeen: false, sfx: 0.7, music: 0.7, voices: true, gentle: false, light: 'high', sway: 1, hints: 'normal', keys: {} };
export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(NS + 'settings') || '{}') }; } catch { return { ...DEFAULT_SETTINGS }; }
}
export function saveSettings(s) { localStorage.setItem(NS + 'settings', JSON.stringify(s)); }
export function applySettings(s) {
  document.body.classList.toggle('crt', !!s.crt);
  document.body.classList.toggle('calm', !!s.calm);
  document.body.classList.toggle('gentle', !!s.gentle);
  document.body.dataset.light = s.light || 'high'; // the 3D (khan/light.js)
  document.body.dataset.sway = s.sway ?? 1; // khan/body.js
  document.body.dataset.hints = s.hints || 'normal'; // khan/goal.js
  document.documentElement.style.setProperty('--story-fs', `${s.storySize}px`);
  sfx.configure(s);
  configureKeys(s);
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
// Ten slots in IndexedDB (ui/db.js), shared by canon and discs. slotMeta() is synchronous: the
// metadata is cached in memory by initStore() at boot and kept current by every write.
// v1.x kept three slots in localStorage (wfs.save.N + wfs.slots). The first v2.0 boot copies them
// into slots 1–3 and leaves the old keys until each copied save has loaded once.
export const SLOTS = 10;
let DB = null;
let META = {};
const LS_SLOTS = () => { try { return JSON.parse(localStorage.getItem(NS + 'slots') || '{}'); } catch { return {}; } };

export async function initStore() {
  DB = await openDB();
  if (!DB.persistent) { META = LS_SLOTS(); return; }
  const mig = await DB.get('kv', 'lsMigrated');
  if (!mig) {
    const old = LS_SLOTS();
    const moved = [];
    for (let n = 1; n <= 3; n++) {
      const data = localStorage.getItem(NS + 'save.' + n);
      if (!data || !old[n]) continue;
      try {
        const state = await unpack(data);
        await DB.put('saves', { slot: n, state, meta: old[n] });
        moved.push(n);
      } catch (e) { console.warn(`Couldn't move save slot ${n}:`, e); }
    }
    await DB.put('kv', { key: 'lsMigrated', value: { at: Date.now(), pending: moved } });
  }
  META = {};
  for (const r of await DB.all('saves')) META[r.slot] = r.meta;
}

export function slotMeta() { return META; }

export async function writeSlot(slot, state, meta) {
  const m = { ...meta, updated: Date.now() };
  if (!DB?.persistent) {
    const data = await pack(state);
    try { localStorage.setItem(NS + 'save.' + slot, data); } catch (e) { throw storageError(e); }
    m.size = data.length;
    META[slot] = m;
    localStorage.setItem(NS + 'slots', JSON.stringify(META));
    return;
  }
  await DB.put('saves', { slot: Number(slot), state, meta: m });
  META[slot] = m;
}

export async function readSlot(slot) {
  if (!DB?.persistent) {
    const data = localStorage.getItem(NS + 'save.' + slot);
    return data ? unpack(data) : null;
  }
  const r = await DB.get('saves', Number(slot));
  if (!r) return null;
  // A save copied from localStorage has now loaded once: the old copy can go.
  const mig = await DB.get('kv', 'lsMigrated');
  if (mig?.value?.pending?.includes(Number(slot))) {
    localStorage.removeItem(NS + 'save.' + slot);
    mig.value.pending = mig.value.pending.filter((n) => n !== Number(slot));
    const old = LS_SLOTS();
    delete old[slot];
    localStorage.setItem(NS + 'slots', JSON.stringify(old));
    await DB.put('kv', mig);
  }
  return r.state;
}

export async function deleteSlot(slot) {
  if (!DB?.persistent) {
    localStorage.removeItem(NS + 'save.' + slot);
    delete META[slot];
    localStorage.setItem(NS + 'slots', JSON.stringify(META));
    return;
  }
  await DB.del('saves', Number(slot));
  delete META[slot];
}

export function firstFreeSlot() {
  for (let i = 1; i <= SLOTS; i++) if (!META[i]) return i;
  return null;
}

export function lastSlot() {
  let best = null;
  for (const [k, v] of Object.entries(META)) if (!v.ended && (!best || v.updated > META[best].updated)) best = k;
  return best;
}

export function getDB() { return DB; }

export async function exportCode(state) { return 'WS1:' + (await pack(state)).replace(/^Z:/, ''); }

// ── codex: endings seen across all runs ──
export function codex() {
  try { return JSON.parse(localStorage.getItem(NS + 'codex') || '{}'); } catch { return {}; }
}
export function recordEnding(pathId, endingId, info) {
  const c = codex();
  c[pathId] ||= {};
  const prev = c[pathId][endingId];
  // diffs: every difficulty this ending has been reached on (entries from before v2.1.3 were Standard).
  const diffs = [...new Set([...(prev ? prev.diffs || ['standard'] : []), info?.diff || 'standard'])];
  const { diff, ...rest } = info || {};
  c[pathId][endingId] = { ...rest, diffs, count: (prev?.count || 0) + 1, first: prev?.first || Date.now(), last: Date.now() };
  localStorage.setItem(NS + 'codex', JSON.stringify(c));
}
