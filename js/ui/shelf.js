// The disc shelf: imported .wayfarer discs in IndexedDB (ui/db.js), and their compiled worlds.
//
//   listDiscs()              → [{ id, manifest, disc, added, updated }] (newest first)
//   importDiscFile(bytes)    → { record, replaced, older }: reads, checks it compiles, stores it
//   deleteDisc(id)
//   worldForDisc(app, id)    → a compiled world (cached for the session), assets as blob URLs
//   discEntry(rec)           → what the record wall and codex need, without compiling
import { getDB } from './store.js';
import { readDisc } from '../disc/io.js';
import { compileDisc, discPathId, DISC_PREFIX } from '../disc/compile.js';
import { compareVersions } from '../disc/format.js';

const worlds = new Map();   // disc id → { version, world, urls }

export const isDiscPath = (pathId) => typeof pathId === 'string' && pathId.startsWith(DISC_PREFIX);
export const discIdOf = (pathId) => pathId.slice(DISC_PREFIX.length);

export async function listDiscs() {
  const db = getDB();
  if (!db) return [];
  const all = await db.all('discs');
  return all.sort((a, b) => (b.updated || 0) - (a.updated || 0));
}

export async function getDisc(id) { return getDB()?.get('discs', id); }

// Reads the file, refuses what can't be played (newer format or game, doesn't compile), and stores
// it, replacing any version of the same disc. `older` is true when the shelf already had a newer
// version (the caller asks first: see confirmOlder).
export async function importDiscFile(bytes, base, { confirmOlder } = {}) {
  const { manifest, disc, assets } = await readDisc(bytes);
  compileDisc(disc, base);   // throws a DiscError with the reason if it can't be played
  const db = getDB();
  const prev = await db.get('discs', disc.meta.id);
  const older = !!prev && compareVersions(disc.meta.version, prev.disc.meta.version) < 0;
  if (older && confirmOlder && !(await confirmOlder(prev, disc))) return null;
  const now = Date.now();
  if (prev) for (const a of await db.all('assets')) if (a.disc === disc.meta.id) await db.del('assets', a.key);
  for (const [path, data] of assets) {
    await db.put('assets', { key: `${disc.meta.id}/${path}`, disc: disc.meta.id, path, blob: new Blob([data], { type: path.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream' }) });
  }
  const record = { id: disc.meta.id, manifest, disc, added: prev?.added || now, updated: now, size: bytes.byteLength ?? bytes.length };
  await db.put('discs', record);
  forget(disc.meta.id);
  return { record, replaced: prev ? prev.disc.meta.version : null, older };
}

export async function deleteDisc(id) {
  const db = getDB();
  for (const a of await db.all('assets')) if (a.disc === id) await db.del('assets', a.key);
  await db.del('discs', id);
  forget(id);
}

function forget(id) {
  const w = worlds.get(id);
  if (w) for (const u of w.urls) URL.revokeObjectURL(u);
  worlds.delete(id);
}

// The disc's asset paths as blob URLs.
async function assetUrls(id) {
  const map = {};
  const urls = [];
  for (const a of await getDB().all('assets')) {
    if (a.disc !== id) continue;
    const u = URL.createObjectURL(a.blob);
    map[a.path] = u;
    urls.push(u);
  }
  return { map, urls };
}

export async function worldForDisc(app, id) {
  const rec = await getDisc(id);
  if (!rec) return null;
  const hit = worlds.get(id);
  if (hit && hit.version === rec.updated) return hit.world;
  forget(id);
  const { map, urls } = await assetUrls(id);
  const world = compileDisc(rec.disc, app.content, { assetUrl: (p) => (p && map[p]) || null });
  worlds.set(id, { version: rec.updated, world, urls });
  return world;
}

// Enough for the wall and the codex, straight from the disc's JSON.
export function discEntry(rec) {
  const d = rec.disc;
  const m = d.meta || {};
  const pr = d.protagonist || {};
  return {
    id: discPathId(d),
    discId: m.id,
    name: pr.name || m.title,
    title: m.subtitle || m.title,
    discTitle: m.title,
    author: m.author,
    version: m.version,
    access: m.access || 'open',
    house: pr.house,
    blurb: [].concat(m.blurb || []),
    warning: m.warning || '',
    dossier: m.dossier || [],
    endings: (d.endings || []).map((e) => ({ id: e.id, title: e.title, tier: e.tier, hint: e.hint })),
    record: d.record || {},
  };
}
