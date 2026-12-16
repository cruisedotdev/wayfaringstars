// Scene preview (PLAN §5.3): play one event in a panel, against a fake state set in a small form.
// The disc is compiled as it stands, a throwaway game is made from it, and nothing persists.
import { h, btn } from '../ui/dom.js';
import { compileDisc, discPathId } from '../disc/compile.js';
import { Game } from '../engine/game.js';
import { playEvent } from '../engine/scenes.js';

// The fake state lives for the session: ed.previewState.
function fakeState(ed) {
  return (ed.previewState ||= { phase: 'program', programYear: 1, careerYear: 1, turn: 4, flags: '', m: {}, bonds: {} });
}

export function previewPanel(ed, getEvent) {
  const st = fakeState(ed);
  const out = h('div.pv-out');
  const numIn = (obj, key, ph) => h('input', { type: 'number', value: obj[key] ?? '', placeholder: ph ?? '', oninput: (e) => { if (e.target.value === '') delete obj[key]; else obj[key] = Number(e.target.value); } });
  const meters = [['stress', 'Stress'], ['energy', 'Energy'], ['money', 'Money'], ...Object.entries(ed.disc.meters || {}).map(([id, m]) => [id, m.name || id])];
  const cast = Object.entries(ed.disc.cast || {});
  const flags = h('textarea.mono', { rows: 2, placeholder: 'flags, one per line', oninput: (e) => { st.flags = e.target.value; } });
  flags.value = st.flags;
  const form = h('details.pv-state', { open: null },
    h('summary', 'Fake state'),
    h('div.fgrid', { style: { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' } },
      h('label.f', h('span.fl', 'Phase'), h('select', { onchange: (e) => { st.phase = e.target.value; } }, ['pre', 'program', 'post'].map((p) => h('option', { value: p, selected: st.phase === p || null }, p)))),
      h('label.f', h('span.fl', 'Program year'), numIn(st, 'programYear', 1)),
      h('label.f', h('span.fl', 'Career year'), numIn(st, 'careerYear', 1)),
      h('label.f', h('span.fl', 'Turn (0–23)'), numIn(st, 'turn', 4)),
      meters.map(([id, name]) => h('label.f', h('span.fl', name), numIn(st.m, id)))),
    h('label.f', h('span.fl', 'Flags'), flags),
    cast.length ? h('div.tbl', h('table', h('thead', h('tr', h('th', 'Character'), h('th', 'Met'), h('th', 'Bond'), h('th', 'Rivalry'))),
      h('tbody', cast.map(([id, c]) => {
        const b = (st.bonds[id] ||= {});
        return h('tr', h('td', c.name || id), h('td', h('input', { type: 'checkbox', checked: b.met !== false || null, onchange: (e) => { b.met = e.target.checked; } })), h('td', numIn(b, 'bond', 30)), h('td', numIn(b, 'rivalry', 0)));
      })))) : null);
  const play = btn('▶ PLAY', () => run(), { cls: 'on small' });
  const panel = h('div.pv', h('div.row', play, h('span.fh', 'Plays this scene once. Nothing is saved.')), form, out);

  async function run() {
    out.replaceChildren();
    const say = (cls, ...kids) => { const el = h(`div.pv-${cls}`, ...kids); out.append(el); el.scrollIntoView({ block: 'nearest' }); return el; };
    let world;
    let game;
    try {
      world = compileDisc(ed.disc, ed.base);
      game = Game.create(world, discPathId(ed.disc), 1234);
      const s = game.state;
      Object.assign(s.time, { phase: st.phase, programYear: st.programYear ?? 1, careerYear: st.careerYear ?? 1, turn: st.turn ?? 4 });
      for (const [k, v] of Object.entries(st.m)) s.m[k] = v;
      for (const f of String(st.flags).split('\n').map((x) => x.trim()).filter(Boolean)) s.flags[f] = true;
      for (const [id, b] of Object.entries(st.bonds)) Object.assign(game.bond(id), { met: b.met !== false, bond: b.bond ?? 30, rivalry: b.rivalry ?? 0 });
    } catch (e) {
      say('err', `The disc doesn’t compile: ${e.message}`);
      return;
    }
    const ev = getEvent();
    if (!ev) { say('err', 'No scene.'); return; }
    const before = JSON.stringify({ m: game.state.m, flags: game.state.flags, bonds: game.state.bonds });
    const io = {
      async sceneStart(m) { say('title', m.title || '(untitled)', m.sub ? h('span.dim', ` · ${m.sub}`) : null); },
      async sceneEnd() {},
      async line(l) {
        if (l.style === 'pause') { say('pause', '—'); return; }
        say(`line.s-${l.style || 'narr'}`, l.speaker ? h('b', { style: { color: l.speaker.color } }, `${l.speaker.short}: `) : null, l.text);
      },
      async art(a) { say('art', a.text); },
      async card(c) { say('card', c.title, c.sub ? h('div.dim', c.sub) : null); },
      async effects(list) { say('fx', list.map((x) => h('span.chip', x.text ?? String(x)))); },
      async check(c) { say('check', `${c.label} check, ${Math.round(c.chance * 100)}%: ${c.success ? 'passed' : 'failed'}`); },
      async notify(t) { say('fx', h('span.chip', t)); },
      async qte() { return undefined; },
      choose({ prompt, options }) {
        return new Promise((resolve) => {
          const box = say('choice', prompt ? h('div.dim', prompt) : null);
          options.forEach((o, i) => box.append(btn(o.locked ? `🔒 ${o.text} — ${o.reason}` : o.text, () => { box.querySelectorAll('button').forEach((b) => { b.disabled = true; }); box.children[i + (prompt ? 1 : 0)].classList.add('on'); resolve(i); }, { cls: 'small', disabled: o.locked })));
        });
      },
    };
    try {
      await playEvent(game, io, ev, ev.isEnding ? { isEnding: true } : {});
      const after = { m: game.state.m, flags: game.state.flags, bonds: game.state.bonds };
      const b = JSON.parse(before);
      const diff = [];
      for (const [k, v] of Object.entries(after.m)) if (b.m[k] !== v) diff.push(`${k} ${b.m[k] ?? 0} → ${v}`);
      for (const [k, v] of Object.entries(after.flags)) if (b.flags[k] !== v && !k.startsWith('_')) diff.push(`flag ${k} = ${JSON.stringify(v)}`);
      for (const [id, x] of Object.entries(after.bonds)) for (const k of ['bond', 'rivalry', 'rstage']) if ((b.bonds[id]?.[k] ?? 0) !== (x[k] ?? 0)) diff.push(`${id} ${k} ${b.bonds[id]?.[k] ?? 0} → ${x[k]}`);
      say('end', 'Scene over.', diff.length ? h('div.dim', `Changed: ${diff.join(' · ')}`) : null);
    } catch (e) {
      console.error(e);
      say('err', `The scene broke: ${e.message}`);
    }
  }
  return panel;
}
