// The game's keybinds: every key the game listens for, by action. OPTIONS › KEYBINDS edits them
// (screens.js); settings.keys keeps only the actions that differ from the defaults. A key is
// KeyboardEvent.key in lower case, so Q is Q on any layout.
//
//   isKey(e, action)     does this event press it?
//   choiceOf(e)          1–9 for a choice key, else 0
//   keyName(action)      its first key, for text on screen ('Space', 'Q'); '' when it has none
//   keyed(el, fn, attr)  text (or an attribute) with a key in it, kept right when the keys change
//
// The editor never calls configureKeys, so there everything stays at its default.

// `on`: the moments an action is listened for. A key can do two jobs only if they never share one.
const EVERY = ['story', 'noise', 'heart', 'vote', 'wall', 'modal'];
export const ACTIONS = [
  { id: 'advance', group: 'STORY', label: 'Next line', keys: [' ', 'enter', 'arrowright'], on: ['story'] },
  { id: 'skip', group: 'STORY', label: 'Fast-forward (hold)', keys: ['control'], on: ['story', 'noise', 'heart', 'vote'] },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: `choice${n}`, group: 'CHOICES AND RACE TACTICS', label: `Choice ${n}`, keys: [`${n}`], on: ['story'] })),
  { id: 'noise', group: 'QUICKTIME EVENTS', label: 'Noise', keys: [' ', 'enter'], on: ['noise'] },
  { id: 'heartLeft', group: 'QUICKTIME EVENTS', label: 'Heartbeat, left', keys: ['q', 'a', 'arrowleft'], on: ['heart'] },
  { id: 'heartRight', group: 'QUICKTIME EVENTS', label: 'Heartbeat, right', keys: ['e', 'd', 'arrowright'], on: ['heart'] },
  { id: 'voteSkip', group: 'QUICKTIME EVENTS', label: 'Skip a vote count', keys: [' ', 'enter', 'escape'], on: ['vote'] },
  { id: 'back', group: 'MENUS', label: 'Close a window', keys: ['escape'], on: ['modal', 'wall'] },
  { id: 'wallPrev', group: 'MENUS', label: 'Previous record', keys: ['arrowleft'], on: ['wall'] },
  { id: 'wallNext', group: 'MENUS', label: 'Next record', keys: ['arrowright'], on: ['wall'] },
  { id: 'wallPick', group: 'MENUS', label: 'Pick a record', keys: ['enter', ' '], on: ['wall'] },
  { id: 'dev', group: 'MENUS', label: 'Dev panel', keys: ['`'], on: EVERY, dev: true },
];
export const MAX_KEYS = 4;
const byId = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));

let custom = {};
export const keysOf = (id) => custom[id] || byId[id].keys;
export const isDefault = (id) => !custom[id];

const same = (a, b) => a.length === b.length && a.every((k, i) => k === b[i]);
export function configureKeys(settings) {
  custom = {};
  for (const [id, keys] of Object.entries(settings?.keys || {})) {
    if (!byId[id] || !Array.isArray(keys)) continue;
    const list = [...new Set(keys.filter((k) => typeof k === 'string' && k))].slice(0, MAX_KEYS);
    if (!same(list, byId[id].keys)) custom[id] = list;
  }
  for (const el of document.querySelectorAll('[data-keyed]')) el.keyedRefresh?.();
}

// ── reading events ──
const keyOf = (e) => (e.key || '').toLowerCase();
// Someone typing in a field (a read-only one, like the save code, doesn't count).
const typing = (e) => {
  const t = e.target;
  return !!t?.matches?.('input, select, textarea, [contenteditable="true"]') && !t.readOnly;
};
// `loose`: with Ctrl, Alt or Meta down too. The quicktimes want that (Ctrl is often still held from
// fast-forwarding); anywhere else Ctrl+R stays the browser's, whatever R is bound to.
export function isKey(e, id, { loose = false } = {}) {
  const k = keyOf(e);
  if (!k || !keysOf(id).includes(k)) return false;
  if (typing(e) && k !== 'escape' && k !== 'control') return false;
  return loose || !((e.ctrlKey || e.metaKey || e.altKey) && /^\p{L}$/u.test(k));
}
export function choiceOf(e) {
  for (let n = 1; n <= 9; n++) if (isKey(e, `choice${n}`)) return n;
  return 0;
}

// ── showing them ──
const NAMES = {
  ' ': 'Space', arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓', control: 'Ctrl', escape: 'Esc',
  altgraph: 'AltGr', capslock: 'Caps Lock', pageup: 'Page Up', pagedown: 'Page Down',
};
export function nameKey(k) {
  if (NAMES[k]) return NAMES[k];
  const up = k.toUpperCase();
  if ([...k].length === 1) return up.length === k.length ? up : k;
  return up[0] + k.slice(1);
}
export const keyName = (id) => (keysOf(id).length ? nameKey(keysOf(id)[0]) : '');
export function keyed(el, fn, attr = null) {
  el.dataset.keyed = '';
  el.keyedRefresh = () => { if (attr) el.setAttribute(attr, fn()); else el.textContent = fn(); };
  el.keyedRefresh();
  return el;
}
// The number on a choice: the key that picks it. Past nine there's no key, only the number.
export const choiceKey = (n) => (n <= 9 ? keyName(`choice${n}`) || '–' : `${n}`);

// ── changing them (settings is app.settings; the caller saves and applies it) ──
// The browser's own keys, and the ones that aren't really a key.
export function refuseKey(k) {
  if (!k || ['dead', 'process', 'unidentified', 'compose'].includes(k)) return 'That key can’t be used.';
  if (k === 'tab' || k === 'meta' || k === 'contextmenu' || /^f\d+$/.test(k)) return `${nameKey(k)} belongs to the browser.`;
  return null;
}
function put(settings, id, keys) {
  settings.keys = { ...(settings.keys || {}) };
  if (same(keys, byId[id].keys)) { delete settings.keys[id]; delete custom[id]; }
  else { settings.keys[id] = keys; custom[id] = keys; }
}
// Whoever already has `key` at a moment `id` is listened for too loses it. → their labels
function takeFrom(settings, id, key) {
  const lost = [];
  for (const a of ACTIONS) {
    if (a.id === id || !keysOf(a.id).includes(key) || !a.on.some((m) => byId[id].on.includes(m))) continue;
    put(settings, a.id, keysOf(a.id).filter((k) => k !== key));
    lost.push(a.label);
  }
  return lost;
}
// Bind `key` to an action, in place of its key number `i` (or as one more). → the actions that lost it
export function bindKey(settings, id, i, key) {
  const keys = [...keysOf(id)];
  if (keys.includes(key)) return [];
  if (i < keys.length) keys[i] = key; else keys.push(key);
  put(settings, id, keys);
  return takeFrom(settings, id, key);
}
export function unbindKey(settings, id, i) { put(settings, id, keysOf(id).filter((_, k) => k !== i)); }
export function resetKeys(settings, id = null) {
  if (!id) { settings.keys = {}; custom = {}; return []; }
  put(settings, id, byId[id].keys);
  return byId[id].keys.flatMap((k) => takeFrom(settings, id, k));
}
