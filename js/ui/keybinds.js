// OPTIONS › KEYBINDS: every key the game uses (keys.js), by action. Click a key and press another to
// change it, ✕ takes it off, + adds one. A key already used at the same moment moves here.
import { h, btn } from './dom.js';
import { ACTIONS, MAX_KEYS, keysOf, isDefault, nameKey, refuseKey, bindKey, unbindKey, resetKeys } from './keys.js';

export function keybinds(settings, save) {
  const dev = new URLSearchParams(location.search).has('dev');
  const actions = ACTIONS.filter((a) => !a.dev || dev);
  const root = h('div.kb');
  const note = h('div.kb-note', { role: 'status' });
  const list = h('div');
  let waiting = null;   // { id, i, stop }: the key being changed

  const say = (text = '', warn = false) => { note.textContent = text || 'Click a key, then press the new one.'; note.classList.toggle('warn', warn); };
  const moved = (key, lost) => (lost.length ? `${nameKey(key)} was taken off: ${lost.join(', ')}.` : '');
  const done = (text, warn, focus) => { save(); say(text, warn); draw(focus); };

  // Wait for the next key, ahead of every other listener in the game (the window's own Esc too).
  const listen = (id, i) => {
    waiting?.stop();
    const onKey = (e) => {
      if (!root.isConnected) { stop(); return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      const key = (e.key || '').toLowerCase();
      const no = refuseKey(key);
      if (no) { say(no, true); return; }
      stop();
      // The release belongs to this press as well (Space clicks a focused button on the way up).
      const onUp = (u) => { if ((u.key || '').toLowerCase() !== key) return; u.preventDefault(); u.stopImmediatePropagation(); window.removeEventListener('keyup', onUp, true); };
      window.addEventListener('keyup', onUp, true);
      const lost = bindKey(settings, id, i, key);
      done(moved(key, lost), lost.length > 0, `${id}.${Math.max(0, keysOf(id).indexOf(key))}`);
    };
    // A click anywhere calls it off; on the waiting key itself, that's all it does.
    const onClick = (e) => {
      const own = e.target.closest?.('.btn.wait');
      stop();
      if (own) { e.preventDefault(); e.stopImmediatePropagation(); }
      if (root.isConnected) { say(); draw(own ? `${id}.${i}` : null); }
    };
    const stop = () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('click', onClick, true);
      waiting = null;
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('click', onClick, true);
    waiting = { id, i, stop };
    say('Press the new key. Click to cancel.');
    draw(`${id}.${i}`);
  };

  const wait = (id, i) => h('button.btn.small.wait', { type: 'button', 'data-kb': `${id}.${i}` }, 'press a key');
  const row = (a) => {
    const keys = keysOf(a.id);
    const at = (i) => waiting?.id === a.id && waiting.i === i;
    return h('div.setting', h('span', a.label), h('div.opts',
      keys.map((k, i) => (at(i) ? wait(a.id, i) : h('span.kb-key',
        h('button.btn.small', { type: 'button', 'data-kb': `${a.id}.${i}`, 'aria-label': `${a.label}: ${nameKey(k)}. Change`, onclick: () => listen(a.id, i) }, nameKey(k)),
        h('button.btn.small', { type: 'button', 'aria-label': `${a.label}: remove ${nameKey(k)}`, title: 'Remove', onclick: () => { unbindKey(settings, a.id, i); done('', false, `${a.id}.${Math.max(0, i - 1)}`); } }, '✕')))),
      at(keys.length) ? wait(a.id, keys.length)
        : keys.length < MAX_KEYS ? h('button.btn.small.plus', { type: 'button', 'data-kb': `${a.id}.${keys.length}`, 'aria-label': `${a.label}: add a key`, title: 'Add a key', onclick: () => listen(a.id, keys.length) }, '+') : null,
      isDefault(a.id) ? null : h('button.btn.small.reset', { type: 'button', onclick: () => {
        const lost = [...new Set(resetKeys(settings, a.id))];
        done(lost.length ? `${a.label} is back to its default. Keys were taken off: ${lost.join(', ')}.` : '', lost.length > 0, `${a.id}.0`);
      } }, 'Reset')));
  };
  const draw = (focus = null) => {
    const groups = [...new Set(actions.map((a) => a.group))];
    list.replaceChildren(...groups.flatMap((g) => {
      const rows = actions.filter((a) => a.group === g).map(row);
      return [h('div.kb-group', g), g.startsWith('CHOICES') ? h('div.kb-choices', rows) : h('div', rows)];
    }));
    if (focus) list.querySelector(`[data-kb="${focus}"]`)?.focus({ preventScroll: true });
  };

  root.append(
    h('div.kb-top', h('span.kb-title', 'KEYBINDS'), btn('Reset all', () => { resetKeys(settings); done('Every key is back to its default.', false); }, { cls: 'small' })),
    note, list);
  say();
  draw();
  return root;
}
