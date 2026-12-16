// The .wayfarer disc format: version, sections, migrations. See docs/editor/DISC_FORMAT.md.
//
// A disc file is a zip holding manifest.json, disc.json and assets/… (MP3s). This module only knows
// the JSON; js/disc/zip.js packs and unpacks, js/disc/compile.js turns disc.json into a world.

// The disc.json format this build writes and reads. A disc with a higher number was made by a newer
// game: readDisc refuses it with a clear message.
export const FORMAT_VERSION = 1;

// The game version this build is (manifest.minGame is compared against it).
export const GAME_VERSION = '2.0.0';

// Sections, in the order the editor lists them and the file stores them.
export const SECTIONS = [
  'meta', 'record', 'protagonist', 'opening', 'config', 'stats', 'calendar', 'world', 'academies',
  'houses', 'inheritance', 'traits', 'meters', 'cast', 'castLife', 'romance', 'events', 'endings',
  'goals', 'actions', 'shop', 'dates', 'gifts', 'art', 'voices', 'career', 'logic', 'advanced',
  'testPresets',
];

// Migrations: MIGRATIONS[n] upgrades a format-n disc to n+1, in place. None yet.
const MIGRATIONS = {};

export function migrateDisc(disc) {
  let v = disc.format ?? 1;
  if (v > FORMAT_VERSION) throw new DiscError(`This disc was made with a newer version of Wayfaring Stars (disc format ${v}; this game reads up to ${FORMAT_VERSION}). Update the game to play it.`);
  while (v < FORMAT_VERSION) {
    const m = MIGRATIONS[v];
    if (!m) throw new DiscError(`No upgrade from disc format ${v}.`);
    m(disc);
    v += 1;
  }
  disc.format = FORMAT_VERSION;
  return disc;
}

export class DiscError extends Error {
  constructor(msg) { super(msg); this.name = 'DiscError'; }
}

// Compare 'a.b.c' version strings: -1, 0, 1.
export function compareVersions(a, b) {
  const pa = String(a || '0').split('.').map((x) => parseInt(x, 10) || 0);
  const pb = String(b || '0').split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d < 0 ? -1 : 1;
  }
  return 0;
}

// The manifest written next to disc.json.
export function makeManifest(disc, extra = {}) {
  const m = disc.meta || {};
  return {
    format: FORMAT_VERSION,
    id: m.id,
    title: m.title,
    author: m.author,
    version: m.version,
    access: m.access || 'open',
    minGame: m.minGame || GAME_VERSION,
    basedOn: m.basedOn || null,
    created: m.created || null,
    updated: new Date().toISOString(),
    hasCode: !!(disc.advanced && disc.advanced.length),
    ...extra,
  };
}

// A fresh id for a disc or an entity: a random UUID where the platform has one.
export function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const h = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${h()}${h()}-${h()}-4${h().slice(1)}-${h()}-${h()}${h()}${h()}`;
}

// A stable id made from a name: 'Agnes Khan' → 'agnes_khan' (unique against `taken`).
export function slugId(name, taken = new Set()) {
  const base = String(name || 'item').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'item';
  let id = base;
  for (let i = 2; taken.has(id); i++) id = `${base}_${i}`;
  return id;
}
