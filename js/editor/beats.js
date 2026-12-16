// The beat editor (PLAN §5.3): a scene's beats as blocks, one per beat, nested for branches, with
// drag to reorder and a Script tab with the same scene as text (js/editor/script.js).
//
// beatEditor(ed, path) edits the beats array at `path` in the disc (e.g. ['events', 3, 'beats']).
import { h, btn } from '../ui/dom.js';
import { getIn } from './forms.js';
import { condBuilder, effectBuilder, litIn, pickLists } from './builders.js';
import { beatsToScript, scriptToBeats, normalizeBeats, lit } from './script.js';

const LINE_KINDS = [['narr', 'Narration'], ['dim', 'Quiet'], ['noise', 'Noise (quicktime)'], ['say', 'Dialogue']];
const PLACEHOLDERS = ['{name}', '{first}', '{year}', '{date}', '{race}', '{place}', '{house}', '{trainer}', '{director}'];

// A string beat, split into what the form shows.
function readLine(s, speakers) {
  if (s === '--') return { kind: 'pause' };
  if (s.startsWith('~ ')) return { kind: 'dim', text: s.slice(2) };
  if (s.startsWith('!! ')) return { kind: 'noise', text: s.slice(3) };
  const m = /^([a-z_0-9]+): ([\s\S]*)$/.exec(s);
  if (m && (speakers.has(m[1]) || m[1] === 'me' || m[1] === 'player')) return { kind: 'say', who: m[1], text: m[2] };
  return { kind: 'narr', text: s };
}
function writeLine(l) {
  if (l.kind === 'pause') return '--';
  if (l.kind === 'dim') return `~ ${l.text ?? ''}`;
  if (l.kind === 'noise') return `!! ${l.text ?? ''}`;
  if (l.kind === 'say') return `${l.who || 'me'}: ${l.text ?? ''}`;
  return l.text ?? '';
}

// What kind of block an object beat is.
function blockKind(b) {
  if (typeof b === 'string') return b === '--' ? 'pause' : 'line';
  if (!b || typeof b !== 'object' || Array.isArray(b)) return 'raw';
  const keys = Object.keys(b);
  const only = (...ks) => keys.every((k) => ks.includes(k));
  if (only('label') && b.label != null) return 'label';
  if (only('goto') && b.goto != null) return 'goto';
  if (only('end') && b.end) return 'end';
  if (only('art', 'caption') && b.art != null) return 'art';
  if (only('card', 'sub') && b.card != null) return 'card';
  if (only('do', 'silent') && b.do) return 'do';
  if (only('if', 'then', 'else') && b.if) return 'if';
  if (only('random') && Array.isArray(b.random)) return 'random';
  if (only('check', 'pass', 'fail') && b.check) return 'check';
  if (only('choice', 'prompt') && Array.isArray(b.choice)) return 'choice';
  return 'raw';
}

const NEW = {
  line: () => '',
  dialogue: () => 'me: ',
  pause: () => '--',
  do: () => ({ do: {} }),
  if: () => ({ if: {}, then: [], else: [] }),
  choice: () => ({ prompt: '', choice: [{ text: 'Option one' }, { text: 'Option two' }] }),
  check: () => ({ check: { stat: 'willpower', dc: 300 }, pass: [], fail: [] }),
  random: () => ({ random: [[], []] }),
  card: () => ({ card: 'TITLE' }),
  art: () => ({ art: '' }),
  label: () => ({ label: 'here' }),
  goto: () => ({ goto: 'here' }),
  end: () => ({ end: true }),
};
const ADD_MENU = [['line', 'Line'], ['dialogue', 'Dialogue'], ['pause', 'Pause'], ['choice', 'Choice'], ['if', 'If'], ['do', 'Effects'], ['check', 'Check'], ['random', 'Random'], ['card', 'Card'], ['art', 'Art'], ['label', 'Label'], ['goto', 'Go to'], ['end', 'End']];

let dragFrom = null;   // the path (in the disc) of the beat being dragged

export function beatEditor(ed, path) {
  const root = h('div.be');
  const tabs = h('div.tabs');
  const body = h('div.be-body');
  let mode = ed.beatTab || 'blocks';
  const speakers = new Set([...Object.keys(ed.disc.cast || {}), ed.disc.protagonist?.id, 'director', 'trainer', 'announcer', 'reporter', 'bartender', 'stranger', 'clerk', 'nurse'].filter(Boolean));
  const L = pickLists(ed);
  const speakerOpts = [['me', `${ed.disc.protagonist?.name || 'Protagonist'} (me)`], ...L.cast, ...['director', 'trainer', 'announcer', 'reporter', 'bartender', 'stranger', 'clerk', 'nurse'].filter((id) => !ed.disc.cast?.[id]).map((id) => [id, `${ed.base.cast[id]?.name || id} (game)`])];

  const draw = () => {
    tabs.replaceChildren(
      btn('BLOCKS', () => { mode = 'blocks'; ed.beatTab = mode; draw(); }, { cls: `small${mode === 'blocks' ? ' on' : ''}` }),
      btn('SCRIPT', () => { mode = 'script'; ed.beatTab = mode; draw(); }, { cls: `small${mode === 'script' ? ' on' : ''}` }));
    body.replaceChildren(mode === 'blocks' ? listEl(path) : scriptEl());
  };

  // ── script tab ──
  function scriptEl() {
    const beats = getIn(ed.disc, path) || [];
    let text;
    try { text = beatsToScript(beats); } catch (e) { return h('p.bad', `This scene has code in it and can’t be shown as script: ${e.message}`); }
    const ta = h('textarea.mono.script', { rows: Math.max(16, text.split('\n').length + 3), spellcheck: 'false' });
    ta.value = text;
    const msg = h('div.script-errs');
    ta.addEventListener('input', () => {
      const r = scriptToBeats(ta.value);
      msg.replaceChildren(...r.errors.map((e) => h('div.bad', `Line ${e.line}: ${e.msg}`)));
      ta.classList.toggle('bad', r.errors.length > 0);
      if (!r.errors.length) ed.set(path, r.beats);
    });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); }
    });
    return h('div', h('p.fh', 'Same scene as text. docs/editor/SCRIPT.md has the rules. The blocks keep the last version without errors.'), ta, msg);
  }

  // ── blocks ──
  const getList = (p) => getIn(ed.disc, p) || [];
  const setList = (p, list) => ed.set(p, list, { structural: true });

  function insertMenu(p, at) {
    const s = h('select.add', {}, h('option', { value: '' }, '+ add'), ADD_MENU.map(([k, l]) => h('option', { value: k }, l)));
    s.addEventListener('change', () => {
      if (!s.value) return;
      const l = [...getList(p)];
      l.splice(at, 0, NEW[s.value]());
      setList(p, l);
      draw();
    });
    return s;
  }

  function listEl(p) {
    const list = getList(p);
    const el = h('div.be-list', list.map((b, i) => blockEl([...p, i], b, i, p)), h('div.be-foot', insertMenu(p, list.length)));
    // Dropping on the empty end of a list appends there.
    el.addEventListener('dragover', (e) => { if (dragFrom) e.preventDefault(); });
    el.addEventListener('drop', (e) => {
      if (!dragFrom || e.defaultPrevented) return;
      e.preventDefault();
      move(dragFrom, p, getList(p).length);
    });
    return el;
  }

  function move(from, toList, toIndex) {
    const fromList = from.slice(0, -1);
    const fi = from[from.length - 1];
    // Not into itself.
    if (toList.length >= from.length && from.every((k, i) => toList[i] === k)) return;
    const disc = JSON.parse(JSON.stringify(ed.disc));
    const src = getIn(disc, fromList);
    const [beat] = src.splice(fi, 1);
    let ti = toIndex;
    const same = fromList.length === toList.length && fromList.every((k, i) => toList[i] === k);
    if (same && fi < ti) ti -= 1;
    // A later sibling's path shifts when an earlier one leaves the same list.
    const adj = [...toList];
    if (!same && fromList.length < toList.length && fromList.every((k, i) => toList[i] === k) && toList[fromList.length] > fi) adj[fromList.length] -= 1;
    let dst = getIn(disc, adj);
    if (!dst) { dst = []; }
    dst.splice(ti, 0, beat);
    ed.set(path, getIn(disc, path), { structural: true });
    dragFrom = null;
    draw();
  }

  function blockEl(p, b, i, listPath) {
    const kind = blockKind(b);
    const head = h('div.bk-head',
      h('span.bk-grip', { title: 'Drag to move' }, '⠿'),
      h('span.bk-kind', kindLabel(kind, b)),
      h('span.grow'),
      insertMenu(listPath, i + 1),
      btn('⧉', () => { const l = [...getList(listPath)]; l.splice(i + 1, 0, JSON.parse(JSON.stringify(b))); setList(listPath, l); draw(); }, { cls: 'small ghost', title: 'Duplicate' }),
      btn('✕', () => { const l = [...getList(listPath)]; l.splice(i, 1); setList(listPath, l); draw(); }, { cls: 'small ghost', title: 'Delete' }));
    const el = h(`div.bk.k-${kind}`, { draggable: 'true' }, head, blockBody(p, b, kind));
    el.addEventListener('dragstart', (e) => {
      if (e.target !== el) return;
      dragFrom = p;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'beat');
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => { el.classList.remove('dragging'); dragFrom = null; });
    el.addEventListener('dragover', (e) => { if (dragFrom) { e.preventDefault(); el.classList.add('over'); } });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', (e) => {
      if (!dragFrom) return;
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove('over');
      move(dragFrom, listPath, i);
    });
    // Typing in a field mustn't start a drag.
    el.addEventListener('mousedown', (e) => { el.draggable = !e.target.closest('input, textarea, select'); });
    return el;
  }

  function kindLabel(kind, b) {
    if (kind === 'line') return { narr: 'Line', dim: 'Quiet line', noise: 'Noise', say: 'Dialogue' }[readLine(b, speakers).kind];
    return { pause: 'Pause', label: 'Label', goto: 'Go to', end: 'End', art: 'Art', card: 'Card', do: 'Effects', if: 'If', random: 'Random', check: 'Check', choice: 'Choice', raw: 'Other' }[kind];
  }

  function branch(title, p) {
    return h('div.bk-branch', h('div.bk-bt', title), listEl(p));
  }

  function blockBody(p, b, kind) {
    const put = (v) => ed.set(p, v);
    switch (kind) {
      case 'pause': return null;
      case 'line': {
        const l = readLine(b, speakers);
        const ta = h('textarea', { rows: Math.min(6, Math.max(1, Math.ceil((l.text || '').length / 90))) });
        ta.value = l.text ?? '';
        const who = h('select.who', {}, speakerOpts.map(([id, n]) => h('option', { value: id }, n)));
        who.value = l.who === 'player' ? 'me' : l.who || 'me';
        const kindSel = h('select', {}, LINE_KINDS.map(([k, n]) => h('option', { value: k }, n)));
        kindSel.value = l.kind;
        const save = () => put(writeLine({ kind: kindSel.value, who: who.value, text: ta.value }));
        ta.addEventListener('input', save);
        who.addEventListener('change', save);
        kindSel.addEventListener('change', () => { save(); draw(); });
        const ph = h('select.ph', { title: 'Insert a placeholder' }, h('option', { value: '' }, '{…}'), PLACEHOLDERS.map((x) => h('option', { value: x }, x)), L.cast.map(([id]) => h('option', { value: `{cast:${id}}` }, `{cast:${id}}`)));
        ph.addEventListener('change', () => { if (!ph.value) return; ta.setRangeText(ph.value, ta.selectionStart, ta.selectionEnd, 'end'); ph.value = ''; save(); ta.focus(); });
        return h('div.bk-line', kindSel, l.kind === 'say' ? who : null, ta, ph);
      }
      case 'label': return h('div.bk-row', h('input.mono', { type: 'text', value: b.label, oninput: (e) => put({ label: e.target.value }) }), h('span.fh', 'A place to jump to (top level only).'));
      case 'goto': return h('div.bk-row', h('input.mono', { type: 'text', value: b.goto, oninput: (e) => put({ goto: e.target.value }) }), h('span.fh', 'Jumps to the label with this name.'));
      case 'end': return h('span.fh', 'Ends the scene here.');
      case 'art': return h('div.bk-row', h('select', { onchange: (e) => put({ ...b, art: e.target.value }) }, h('option', { value: '' }, '— art —'), Object.keys({ ...ed.base.art, ...(ed.disc.art || {}) }).map((k) => h('option', { value: k, selected: k === b.art || null }, k))), h('input', { type: 'text', placeholder: 'caption', value: b.caption ?? '', oninput: (e) => put(e.target.value ? { ...b, caption: e.target.value } : { art: b.art }) }));
      case 'card': return h('div.bk-row', h('input', { type: 'text', placeholder: 'TITLE', value: b.card, oninput: (e) => { b = { ...b, card: e.target.value }; put(b); } }), h('input', { type: 'text', placeholder: 'subtitle', value: b.sub ?? '', oninput: (e) => { b = { ...b, sub: e.target.value || undefined }; if (!b.sub) delete b.sub; put(b); } }));
      case 'do': return h('div', effectBuilder(ed, b.do, (eff) => { b = { ...b, do: eff || {} }; put(b); }), h('label.chk', h('input', { type: 'checkbox', checked: b.silent || null, onchange: (e) => { b = { ...b }; if (e.target.checked) b.silent = true; else delete b.silent; put(b); } }), h('span', 'Don’t show the changes')));
      case 'if': return h('div',
        h('div.bk-cond', h('span.fh', 'If'), condBuilder(ed, b.if, (c) => ed.set([...p, 'if'], c || {}))),
        branch('THEN', [...p, 'then']),
        branch('ELSE', [...p, 'else']));
      case 'random': return h('div',
        (b.random || []).map((_, j) => h('div', branch(`OPTION ${j + 1}`, [...p, 'random', j]), b.random.length > 1 ? btn('Remove option', () => { const r = [...b.random]; r.splice(j, 1); put({ random: r }); draw(); }, { cls: 'small ghost' }) : null)),
        btn('+ option', () => { put({ random: [...(b.random || []), []] }); draw(); }, { cls: 'small' }));
      case 'check': return h('div', checkSpec(b.check, (c) => ed.set([...p, 'check'], c)), branch('PASS', [...p, 'pass']), branch('FAIL', [...p, 'fail']));
      case 'choice': return h('div',
        h('div.bk-row', h('span.fh', 'Prompt'), h('input', { type: 'text', placeholder: '(none)', value: b.prompt ?? '', oninput: (e) => ed.set([...p, 'prompt'], e.target.value || undefined) })),
        b.choice.map((o, j) => optionEl([...p, 'choice', j], o, j, p)),
        btn('+ option', () => { ed.set([...p, 'choice'], [...b.choice, { text: 'New option' }], { structural: true }); draw(); }, { cls: 'small' }));
      default: return h('div', h('p.fh', 'A beat the blocks don’t have a form for. Edit it as a value, or in the Script tab.'), litIn(b, (v) => { if (v !== undefined) put(v); }));
    }
  }

  function checkSpec(c, set) {
    c = c || {};
    const by = c.stat ? 'stat' : c.meter ? 'meter' : c.bond ? 'bond' : 'stat';
    const list = by === 'stat' ? L.stat : by === 'meter' ? L.meter : L.cast;
    return h('div.bk-row',
      h('span.fh', 'Roll on'),
      h('select', { onchange: (e) => { set({ [e.target.value]: '', dc: c.dc ?? 300 }); draw(); } }, [['stat', 'a stat'], ['meter', 'a bar'], ['bond', 'a bond']].map(([v, l]) => h('option', { value: v, selected: v === by || null }, l))),
      h('select', { onchange: (e) => set({ ...c, [by]: e.target.value }) }, h('option', { value: '' }, '—'), list.map(([v, l]) => h('option', { value: v, selected: v === c[by] || null }, l))),
      h('span.fh', 'against'),
      h('input', { type: 'number', value: c.dc ?? '', style: { width: '90px' }, oninput: (e) => set({ ...c, dc: Number(e.target.value) || 0 }) }),
      h('input', { type: 'text', placeholder: 'label (optional)', value: c.label ?? '', oninput: (e) => { const n = { ...c, label: e.target.value }; if (!n.label) delete n.label; set(n); } }));
  }

  function optionEl(p, o, j, choicePath) {
    const set = (k, v) => ed.set([...p, k], v);
    const hasCheck = !!o.check;
    return h('div.bk-opt',
      h('div.bk-row',
        h('span.bk-kind', `* ${j + 1}`),
        h('input.grow', { type: 'text', value: o.text, oninput: (e) => set('text', e.target.value) }),
        btn('✕', () => { const l = [...getIn(ed.disc, [...choicePath, 'choice'])]; l.splice(j, 1); ed.set([...choicePath, 'choice'], l, { structural: true }); draw(); }, { cls: 'small ghost', title: 'Remove option' })),
      h('details.bk-more', { open: o.req || o.if || o.do || o.check || o.hint || o.lockText || o.echo ? true : null },
        h('summary', 'settings'),
        h('div.bk-row', h('span.fh', 'Hint'), h('input', { type: 'text', value: o.hint ?? '', oninput: (e) => set('hint', e.target.value || undefined) }),
          h('span.fh', 'Says'), h('input', { type: 'text', value: o.echo ?? '', placeholder: 'her line, if she says it', oninput: (e) => set('echo', e.target.value || undefined) })),
        h('div.bk-cond', h('span.fh', 'Locked unless'), condBuilder(ed, o.req, (c) => set('req', c))),
        o.req ? h('div.bk-row', h('span.fh', 'Lock text'), h('input', { type: 'text', value: o.lockText ?? '', placeholder: 'in her voice, instead of the requirement', oninput: (e) => set('lockText', e.target.value || undefined) }), h('label.chk', h('input', { type: 'checkbox', checked: o.hide || null, onchange: (e) => set('hide', e.target.checked || undefined) }), h('span', 'Hide while locked'))) : null,
        h('div.bk-cond', h('span.fh', 'Only shown if'), condBuilder(ed, o.if, (c) => set('if', c))),
        h('div.bk-cond', h('span.fh', 'Effects'), effectBuilder(ed, o.do, (eff) => set('do', eff))),
        h('div.bk-row', h('label.chk', h('input', { type: 'checkbox', checked: o.kind || null, onchange: (e) => set('kind', e.target.checked || undefined) }), h('span', 'A kind reply (costs stress when she’s frayed)')),
          h('label.chk', h('input', { type: 'checkbox', checked: hasCheck || null, onchange: (e) => { if (e.target.checked) { ed.set(p, { ...o, check: { stat: 'charisma', dc: 300 }, pass: [], fail: [] }, { structural: true }); } else { const n = { ...o }; delete n.check; delete n.pass; delete n.fail; ed.set(p, n, { structural: true }); } draw(); } }), h('span', 'Roll for it')))),
      hasCheck ? h('div', checkSpec(o.check, (c) => set('check', c)), branch('PASS', [...p, 'pass']), branch('FAIL', [...p, 'fail'])) : null,
      branch(hasCheck ? 'THEN (after the roll)' : 'THEN', [...p, 'then']));
  }

  draw();
  root.append(tabs, body);
  return root;
}

export { normalizeBeats, lit };
