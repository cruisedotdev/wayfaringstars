// The Advanced section (PLAN §4.8, §5.2): code components. A monospace box (no syntax colours yet),
// a syntax check as you type, the API on the side, and the note that's always there.
import { h, btn, confirmBox } from '../ui/dom.js';
import { field, text, select, check, group, grid, getIn } from './forms.js';
import { TRIGGERS } from '../engine/rules.js';
import { slugId } from '../disc/format.js';

const API = `wfs.state, wfs.game      the live game (full access)
wfs.vars                 what the moment passes in (place, raceId…)
wfs.apply(effects)       apply effects, shown like a rule's
wfs.cond(condition)      true / false
wfs.queue(eventId, n)    queue an event in n turns
await wfs.play(beats)    play beats (or an event id) now
wfs.rng()                0..1, seeded
wfs.data                 your own bag, kept in the save

wfs.ui.hubButton({ id, label, desc, onClick: (wfs) => … })
wfs.ui.statusWindow({ id, title, render: () => 'text' })
wfs.ui.statPanel({ id, title, render: () => 'text' })
await wfs.ui.modal({ title, text, buttons: ['No', 'Yes'] })  → index

Errors are caught: the component is switched off for that save
and the player sees its name. 'init' runs every time a game
starts or loads, so set up windows and buttons there.`;

const triggerOpts = () => [['init', 'When the game starts or loads (init)'], ['manual', 'Only from other code (manual)'], ...Object.entries(TRIGGERS).map(([k, t]) => [k, t.label])];
const idx = (ed, id) => (ed.disc.advanced || []).findIndex((c) => c.id === id);

export const advancedSection = {
  id: 'advanced', label: 'Advanced',
  list: (ed) => (ed.disc.advanced || []).map((c) => ({ id: c.id, label: c.name || c.id, tag: c.off ? 'off' : '' })),
  render(ed, id) {
    const stuck = h('p.stuck', 'Stuck? Ask Soup!');
    if (!id) {
      return h('div.stack', stuck,
        h('p.fh', 'Components are code that runs with the game: at a moment (like a rule), when the game starts, or from a button. They can add a button to the hub, a window, a box. docs/editor/ADVANCED.md has a worked example (a team system).'),
        h('div.row', btn('New component', async () => {
          const name = await ed.ask('NEW COMPONENT', 'Name');
          if (!name) return;
          const cid = slugId(name, new Set((ed.disc.advanced || []).map((c) => c.id)));
          ed.set(['advanced'], [...(ed.disc.advanced || []), { id: cid, name, trigger: 'init', code: "// wfs.ui.statusWindow({ id: 'hello', title: 'HELLO', render: () => 'Hi.' });\n" }], { structural: true });
          ed.go('advanced', cid);
        }, { cls: 'on' })),
        h('pre.mono.api', API));
    }
    const i = idx(ed, id);
    if (i < 0) return h('p.fh', 'Not found.');
    const C = ['advanced', i];
    const ta = h('textarea.mono.code', { rows: 22, spellcheck: 'false', wrap: 'off' });
    ta.value = ed.get([...C, 'code']) || '';
    const msg = h('div.code-msg');
    const syntax = () => {
      try {
        // eslint-disable-next-line no-new-func
        new Function('wfs', `"use strict";\nreturn (async () => {\n${ta.value}\n})();`);
        msg.className = 'code-msg dim'; msg.textContent = 'No syntax errors.';
      } catch (e) { msg.className = 'code-msg bad'; msg.textContent = `Syntax: ${e.message}`; }
    };
    ta.addEventListener('input', () => { ed.set([...C, 'code'], ta.value); syntax(); });
    ta.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } });
    syntax();
    return h('div.stack', stuck,
      h('div.row', h('span.grow.dim', `id: ${id}`), btn('Delete', async () => {
        if (!(await confirmBox('DELETE', `Delete the component ${ed.get([...C, 'name']) || id}?`, 'Delete'))) return;
        const l = [...ed.disc.advanced]; l.splice(i, 1); ed.set(['advanced'], l.length ? l : undefined, { structural: true }); ed.go('advanced');
      }, { cls: 'small' })),
      group('COMPONENT', grid([
        field('Name', text(ed, [...C, 'name'])),
        field('Runs', select(ed, [...C, 'trigger'], triggerOpts(), { empty: false })),
        field('Off', h('div', check(ed, [...C, 'off'], 'Switched off'))),
      ], 3)),
      h('div.code-split', h('div', ta, msg), h('pre.mono.api', API)));
  },
};
