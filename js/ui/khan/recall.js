// What's kept from one of Agnes Khan's horror runs to the next (docs/khan/HORROR17.md §4): which nights have been seen, how many runs there
// have been and whose they were, and how the last one went (horror_mech.js, summary). It decides what's dealt next (content's horror/deal.js).
// It's its own key in this browser's storage, wfs.khan.nights. It's never in a save, it's never sent anywhere, and no save or setting is changed by it.
//
//   recall.get() → { seen: { id: times }, finds: { id: [keys] }, runs, by: { goddess: runs }, last } or null     recall.night(run, id)     recall.end(run, last)
//   recall.find(id, key)   something small that she's looked at on that night. What it was is in the night's own file (content's horror/deck/, finds), and nights_page.js shows them
//
// Playing the same night of the same run again doesn't count twice.
const KEY = 'wfs.khan.nights';
const off = () => new URLSearchParams(location.search).has('test');
const read = () => { try { const m = JSON.parse(localStorage.getItem(KEY)); if (m && typeof m === 'object') return { runs: Number(m.runs) || 0, seen: { ...m.seen }, finds: { ...m.finds }, by: { ...m.by }, last: m.last || null, now: m.now || null, ended: m.ended || null }; } catch { /* it starts over */ } return null; };
const write = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* it isn't kept, then */ } };
const fresh = () => ({ runs: 0, seen: {}, finds: {}, by: {}, last: null, now: null, ended: null });

export const recall = {
  get: read,
  night(run, id) { if (off()) return; const m = read() || fresh(); if (m.now?.run !== run) m.now = { run, ids: [] }; if (m.now.ids.includes(id)) return; m.now.ids.push(id); m.seen[id] = (Number(m.seen[id]) || 0) + 1; write(m); },
  find(id, key) { if (off()) return; const m = read() || fresh(); const l = Array.isArray(m.finds[id]) ? m.finds[id] : []; if (l.includes(key)) return; m.finds[id] = [...l, key]; write(m); },
  end(run, last) { if (off() || !last) return; const m = read() || fresh(); if (m.ended !== run) { m.runs += 1; if (last.by) m.by[last.by] = (m.by[last.by] || 0) + 1; } m.ended = run; m.last = last; write(m); },
};
