// Test, check, simulate in the editor (PLAN §5.5, §5.6): the Simulate dialog, and the Test section
// (a setup form, presets saved in the disc as testPresets, Run → fast-forward in the worker →
// index.html?test in a new tab).
import { h, btn, modal, win, toast } from '../ui/dom.js';
import { field, text, num, select, multi, group, grid, json } from './forms.js';
import { castOpts, statOpts, styleOpts, traitOpts } from './sections.js';
import { getIn } from './forms.js';

function worker(msg, onMsg) {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./simworker.js', import.meta.url), { type: 'module' });
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'error') { w.terminate(); reject(Object.assign(new Error(m.msg), { stack: m.stack })); return; }
      if (m.type === 'report' || m.type === 'ff') { w.terminate(); resolve(m); return; }
      onMsg?.(m);
    };
    w.onerror = (e) => { w.terminate(); reject(new Error(e.message || 'The worker failed to start.')); };
    w.postMessage(msg);
  });
}

// ───────────────────────── Simulate ─────────────────────────
export async function simulateDialog(ed) {
  if (ed.check.errors.length) { toast('Fix the checker errors first.'); return; }
  const out = h('div.sim-out');
  const go = async (games) => {
    out.replaceChildren(h('p', `Playing ${games} careers with the bot…`), h('div.sim-bar', h('span', { style: { width: '0%' } })));
    const bar = out.querySelector('.sim-bar span');
    const t0 = performance.now();
    try {
      const { report } = await worker({ cmd: 'sim', disc: ed.disc, games, seed: 1 }, (m) => {
        if (m.type === 'game') { bar.style.width = `${Math.round(((m.i + 1) / games) * 100)}%`; out.firstChild.textContent = `Playing ${games} careers with the bot… ${m.i + 1} done${m.r.crash ? ' (one crashed)' : ''}`; }
      });
      out.replaceChildren(reportView(ed, report, Math.round((performance.now() - t0) / 1000)));
    } catch (e) {
      out.replaceChildren(h('p.bad', `The simulation failed: ${e.message}`), h('pre.bad', e.stack || ''));
    }
  };
  const p = modal((close) => win('SIMULATE', [
    h('p.dim', 'A bot plays whole careers on this disc: crashes, which endings it reaches, how the Program reviews go, and rough balance. Nothing is saved.'),
    h('div.actions', { style: { justifyContent: 'flex-start' } }, btn('5 careers', () => go(5), { cls: 'small' }), btn('20 careers', () => go(20), { cls: 'small on' })),
    out,
    h('div.actions', btn('Close', () => close())),
  ], { cls: 'wide' }));
  go(20);
  return p;
}

function reportView(ed, r, secs) {
  const pct = (x) => (x == null ? '—' : `${Math.round(x * 100)}%`);
  const yen = (x) => (x == null ? '—' : `¥${Math.round(x).toLocaleString()}`);
  const title = (id) => ed.disc.endings?.find((e) => e.id === id)?.title || id;
  return h('div',
    h('p', `${r.games} careers in ${secs}s. ${r.crashes.length ? `${r.crashes.length} crashed.` : 'No crashes.'}`),
    r.crashes.length ? group('CRASHES', r.crashes.map((c) => h('div.bad', h('b', `Seed ${c.seed}, ${c.crash.date}: ${c.crash.msg}`), h('div.dim', `In ${c.crash.event || '(no scene)'}${c.crash.line ? `, after “${c.crash.line.slice(0, 80)}”` : ''}`), h('pre.dim', c.crash.stack)))) : null,
    group('ENDINGS', h('div.tbl', h('table', h('tbody',
      Object.entries(r.endings).sort((a, b) => b[1] - a[1]).map(([id, n]) => h('tr', h('td', title(id)), h('td.mono.dim', id), h('td', `${n} of ${r.games}`))),
      r.endingsNever.map((id) => h('tr.off', h('td', title(id)), h('td.mono.dim', id), h('td', 'never'))))))),
    group('BALANCE (MEDIANS)', h('div.kv',
      h('span.k', 'Program reviews passed'), h('span', pct(r.reviewPass)),
      h('span.k', 'Races / wins'), h('span', `${r.races ?? '—'} / ${r.wins ?? '—'}`),
      h('span.k', 'Peak world rank'), h('span', r.peak == null ? '—' : `#${r.peak}`),
      h('span.k', 'Highest stress'), h('span', r.maxStress ?? '—'),
      h('span.k', 'Money at the end'), h('span', yen(r.money)),
      h('span.k', 'Worst debt'), h('span', yen(r.maxDebt)))),
    r.eventsNever.length ? group('YOUR EVENTS THAT NEVER PLAYED', [h('p.fh', 'Not always a problem: some are rare, or wait on choices a bot doesn’t make.'), h('div.cards', r.eventsNever.map((id) => btn(id, () => ed.go('events', id), { cls: 'card' })))]) : null,
    h('p.fh', 'The bot isn’t a player: treat the balance numbers as rough.'));
}

// ───────────────────────── Test ─────────────────────────
// A setup: { name, phase: 'pre'|'play', careerYear, turn, seed, stats, roofs, apt, style, traits, m,
// flags: [names], bonds: { id: { met, bond, rivalry, rstage } }, seen: [ids], status, hail,
// record: { G1, G2, G3, OP } (wins added this year) }.
const blank = () => ({ name: 'New test', phase: 'play', careerYear: 1, turn: 0, seed: 1 });

export const testSection = {
  id: 'testPresets', label: 'Test',
  list: (ed) => (ed.disc.testPresets || []).map((p, i) => ({ id: p.id || `#${i}`, label: p.name || p.id })),
  render(ed, id) {
    if (!id) {
      return h('div.stack',
        h('p.fh', 'Drop into the disc at any date. The bot plays up to it (that’s the world filling in), your setup is applied on top, and the game opens in a new tab with a test toolbar. Test runs never save.'),
        h('div.row', btn('New test', () => {
          const list = ed.disc.testPresets || [];
          const pid = `test${list.length + 1}`;
          ed.set(['testPresets'], [...list, { id: pid, ...blank(), name: `Test ${list.length + 1}` }], { structural: true });
          ed.go('testPresets', pid);
        }, { cls: 'on' })),
        h('p.fh', 'Tests are saved in the disc (only in the editor: export leaves them in, players never see them).'));
    }
    const i = (ed.disc.testPresets || []).findIndex((p, j) => (p.id || `#${j}`) === id);
    if (i < 0) return h('p.fh', 'Not found.');
    return setupForm(ed, ['testPresets', i]);
  },
};

function setupForm(ed, P) {
  const p = ed.get(P);
  const flagNames = allFlags(ed);
  const cast = castOpts(ed);
  const evs = (ed.disc.events || []).map((e) => [e.id, e.title ? `${e.id} · ${e.title}` : e.id]);
  const status = h('div.dim');
  const run = btn('▶ RUN TEST', () => runTest(ed, ed.get(P), status), { cls: 'on' });
  return h('div.stack',
    h('div.row', run, status, h('span.grow'), btn('Delete', () => { const l = [...ed.disc.testPresets]; l.splice(P[1], 1); ed.set(['testPresets'], l.length ? l : undefined, { structural: true }); ed.go('testPresets'); }, { cls: 'small' })),
    group('WHEN', grid([
      field('Name', text(ed, [...P, 'name'])),
      field('Start', select(ed, [...P, 'phase'], [['pre', 'the very beginning'], ['play', 'a date']], { empty: false })),
      field('Career year', num(ed, [...P, 'careerYear'], { min: 1, max: 12 }), '1 = the first Program year.'),
      field('Turn (0–23)', num(ed, [...P, 'turn'], { min: 0, max: 23 }), '0 = early January.'),
      field('World seed', num(ed, [...P, 'seed'], { min: 1 }), 'Same seed, same world.'),
    ], 5)),
    group('HER', [
      field('Stats (empty: as the bot left them)', grid(statOpts(ed).map(([sid, name]) => field(name, num(ed, [...P, 'stats', sid], { min: 0, max: 1200 }))), 6)),
      field('Ceilings', grid(statOpts(ed).map(([sid, name]) => field(name, num(ed, [...P, 'roofs', sid], { min: 0, max: 1200 }))), 6)),
      grid([field('Style', select(ed, [...P, 'style'], styleOpts(ed), { empty: '(as is)' })), field('Status', select(ed, [...P, 'status'], [['program', 'in the Program'], ['graduate', 'graduated'], ['solo', 'solo (expelled)']], { empty: '(as is)' })), field('Hailed', select(ed, [...P, 'hail'], [['tracen', 'the school'], ['house', 'her house'], ['free', 'no one']], { empty: '(as is)' }))], 3),
      field('Traits (replace hers)', multi(ed, [...P, 'traits'], traitOpts(ed))),
      field('Bars & money', grid([['money', 'Money'], ['debt', 'Debt'], ['stress', 'Stress'], ['energy', 'Energy'], ['standing', 'Standing'], ...Object.entries(ed.disc.meters || {}).map(([mid, m]) => [mid, m.name || mid])].map(([mid, name]) => field(name, num(ed, [...P, 'm', mid]))), 6)),
      field('Wins added this year', grid(['G1', 'G2', 'G3', 'OP'].map((g) => field(g, num(ed, [...P, 'record', g], { min: 0, max: 20 }))), 4), 'For testing Program goals.'),
    ]),
    group('FLAGS ON', flagNames.length ? multi(ed, [...P, 'flags'], flagNames.map((f) => [f, f])) : h('p.fh', 'No flags in the disc yet.')),
    cast.length ? group('PEOPLE', h('div.tbl', h('table', h('thead', h('tr', h('th', 'Character'), h('th', 'Met'), h('th', 'Bond'), h('th', 'Rivalry'), h('th', 'Romance stage'))),
      h('tbody', cast.map(([cid, name]) => h('tr', h('td', name), h('td', select(ed, [...P, 'bonds', cid, 'met'], [[true, 'yes'], [false, 'no']], { empty: '(as is)' })), h('td', num(ed, [...P, 'bonds', cid, 'bond'], { min: 0, max: 100 })), h('td', num(ed, [...P, 'bonds', cid, 'rivalry'], { min: 0, max: 100 })), h('td', num(ed, [...P, 'bonds', cid, 'rstage'], { min: 0, max: 6 })))))))) : null,
    group('ALREADY SEEN', evs.length ? h('details', h('summary', `${(p.seen || []).length} event(s)`), multi(ed, [...P, 'seen'], evs)) : h('p.fh', 'No events yet.')),
    group('JSON', json(ed, P, { rows: 8 }), { cls: 'raw' }));
}

function allFlags(ed) {
  const out = new Set();
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach(walk); return; }
    for (const [k, x] of Object.entries(v)) {
      if ((k === 'flag' || k === 'notFlag') && typeof x === 'string') out.add(x);
      if ((k === 'flags' || k === 'add') && x && typeof x === 'object' && !Array.isArray(x)) Object.keys(x).forEach((f) => out.add(f));
      if (k !== 'testPresets') walk(x);
    }
  };
  walk({ ...ed.disc, testPresets: undefined });
  return [...out].sort();
}

// Apply a setup on top of a state (after the fast-forward).
export function applySetup(state, p, world) {
  const s = state;
  for (const k of ['stats', 'roofs', 'apt', 'm']) if (p[k]) Object.assign(s[k], p[k]);
  if (p.style) s.style = p.style;
  if (p.traits) s.traits = [...p.traits];
  for (const f of p.flags || []) s.flags[f] = true;
  for (const id of p.seen || []) s.seen[id] = true;
  for (const [id, b] of Object.entries(p.bonds || {})) {
    const cur = (s.bonds[id] ||= { met: false, bond: 0, rivalry: 0, rstage: 0 });
    for (const k of ['met', 'bond', 'rivalry', 'rstage']) if (b[k] !== undefined) cur[k] = b[k];
    if (b.rstage !== undefined) cur.romance = b.rstage >= 3;
  }
  if (p.status) s.career.status = p.status;
  if (p.hail) { s.career.hail = p.hail; if (s.time.phase === 'program') s.time.phase = 'post'; }
  for (const [grade, n] of Object.entries(p.record || {})) {
    for (let i = 0; i < n; i++) s.career.races.push({ abs: s.absTurn, cy: s.time.careerYear, year: s.time.year, turn: s.time.turn, phase: s.time.phase, raceId: `test-${grade}-${i}`, name: `Test win (${grade})`, grade, intl: false, place: 1, field: 12, behindM: 0, cast: [] });
  }
  return s;
}

async function runTest(ed, p, status) {
  if (ed.check.errors.length) { toast('Fix the checker errors first.'); return; }
  await ed.save();
  const tab = window.open('', '_blank');
  status.textContent = 'Playing up to the date…';
  try {
    const target = p.phase === 'pre' ? { phase: 'pre' } : { careerYear: p.careerYear || 1, turn: p.turn || 0 };
    const res = await worker({ cmd: 'ff', disc: ed.disc, target, seed: p.seed || 1 }, (m) => { if (m.type === 'turn') status.textContent = `Playing up to the date… ${m.date}`; });
    const state = applySetup(res.state, p);
    await ed.db.put('kv', { key: 'test', value: { disc: ed.disc, projectId: ed.project.id, state, label: p.name, at: Date.now() } });
    status.textContent = res.reached ? 'Opened in a new tab.' : 'The career ended before that date: opened where it ended.';
    const url = 'index.html?test';
    if (tab) tab.location.href = url; else window.open(url, '_blank');
  } catch (e) {
    status.textContent = `Failed: ${e.message}`;
    tab?.close();
  }
}
