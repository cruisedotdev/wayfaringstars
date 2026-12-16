// Test mode (PLAN §5.5): index.html?test opens the run the editor prepared (IndexedDB kv 'test':
// { disc, projectId, state, label }) with a toolbar: live state, fire any event, why didn't it
// fire?, skip turns / jump to a date, force the next race result. Test runs never save.
import { h, btn, win, toast, modal, alertBox } from './dom.js';
import { getDB } from './store.js';
import { compileDisc, discPathId } from '../disc/compile.js';
import { Game } from '../engine/game.js';
import { playEvent } from '../engine/scenes.js';
import { explainEvent } from '../engine/events.js';
import { hubModel } from '../engine/actions.js';
import { BotIO, mulberry } from '../sim/bot.js';
import { renderHub } from './hub.js';

export const isTest = () => new URLSearchParams(location.search).has('test');

export async function startTest(app) {
  const db = getDB();
  const rec = (await db.get('kv', 'test'))?.value;
  if (!rec) { await alertBox('NO TEST', 'Nothing to test. Start a test from the editor.'); return false; }
  const proj = rec.projectId ? await db.get('projects', rec.projectId) : null;
  const urls = {};
  for (const [p, b] of Object.entries(proj?.assets || {})) urls[p] = URL.createObjectURL(b);
  let world;
  try {
    world = compileDisc(rec.disc, app.content, { assetUrl: (p) => (p && urls[p]) || null });
  } catch (e) {
    await alertBox('TEST FAILED', `The disc doesn’t compile: ${e.message}`);
    return false;
  }
  const game = new Game(world, rec.state);
  app.test = rec;
  app.slot = null;
  document.title = `TEST · ${rec.disc.meta?.title || 'disc'}`;
  installBar(app);
  await app.run(game);
  return true;
}

function installBar(app) {
  let open = false;
  const tab = btn('TEST', () => { open = !open; render(); }, { cls: 'small on' });
  const panel = h('div.testpanel');
  const bar = h('div.testbar', tab, panel);
  document.body.append(bar);
  const at = () => app.io?.atHub;
  function render() {
    panel.replaceChildren();
    panel.style.display = open ? 'block' : 'none';
    if (!open) return;
    const g = app.game;
    if (!g) { panel.append(h('p.dim', 'No game.')); return; }
    const s = g.state;
    const hub = at();
    panel.append(
      h('div.dim', `${app.test.label || 'Test'} · ${g.dateShort()} · ${s.time.phase}${hub ? ' · at the hub' : ''}`),
      h('div.tb-row', btn('State', () => stateEditor(app), { cls: 'small' }), btn('Events', () => eventsPanel(app), { cls: 'small' })),
      h('div.tb-row', h('span.dim', 'Skip'), ...[1, 4, 12, 24].map((n) => btn(`${n}`, () => skip(app, n), { cls: 'small', disabled: !hub })), h('span.dim', 'turns')),
      h('div.tb-row', h('span.dim', 'Next race:'), ...[1, 2, 3, 8].map((p) => btn(`#${p}`, () => { g.testForce = { place: p }; toast(`Next race result forced: ${p === 1 ? 'a win' : `#${p}`}.`); }, { cls: 'small' })), g.testForce ? h('span', ` (#${g.testForce.place} set)`) : null),
      h('p.dim', { style: { fontSize: '11px' } }, 'Test runs never save. Close the tab when you’re done.'));
  }
  setInterval(() => { if (open && !document.querySelector('.modal-back')) render(); }, 1500);
  render();
}

// ── live state ──
function stateEditor(app) {
  const g = app.game;
  const s = g.state;
  const parts = { 'Bars & money (m)': 'm', Stats: 'stats', Ceilings: 'roofs', Flags: 'flags', Bonds: 'bonds', Traits: 'traits', Time: 'time' };
  return modal((close) => {
    const areas = Object.entries(parts).map(([label, k]) => {
      const ta = h('textarea.mono', { rows: k === 'bonds' ? 8 : 4, spellcheck: 'false' });
      ta.value = JSON.stringify(s[k], null, k === 'bonds' ? 1 : 0);
      return [k, label, ta];
    });
    const msg = h('div.bad');
    return win('STATE', [
      h('p.dim', 'Edit and apply. Changes show at the next hub.'),
      ...areas.map(([, label, ta]) => h('label.f', h('span.fl', label), ta)),
      msg,
      h('div.actions', btn('Cancel', () => close()), btn('Apply', () => {
        try {
          const next = Object.fromEntries(areas.map(([k, , ta]) => [k, JSON.parse(ta.value)]));
          Object.assign(s, next);
          refreshHub(app);
          close();
        } catch (e) { msg.textContent = `Not valid JSON: ${e.message}`; }
      }, { cls: 'on' })),
    ], { cls: 'wide' });
  });
}

function refreshHub(app) {
  const io = app.io;
  if (!io?.atHub) return;
  const { resolve } = io.atHub;
  const model = hubModel(app.game);
  io.atHub.model = model;
  renderHub(io, model, resolve);
}

// ── events: fire now, why not ──
function eventsPanel(app) {
  const g = app.game;
  const list = [...g.content.events.filter((e) => e.path === g.state.pathId), ...g.content.events.filter((e) => !e.path)];
  return modal((close) => {
    const sel = h('select', {}, h('optgroup', { label: 'This disc' }, list.filter((e) => e.path).map((e) => h('option', { value: e.id }, `${e.id}${e.title ? ` · ${e.title}` : ''}`))),
      h('optgroup', { label: 'The game’s everyday scenes' }, list.filter((e) => !e.path).map((e) => h('option', { value: e.id }, e.id))));
    const out = h('div.tb-why');
    const why = () => {
      const ev = g.content.eventIndex[sel.value];
      out.replaceChildren(...explainEvent(g, ev).map((r) => h(`div${r.ok === true ? '.up' : r.ok === false ? '.down' : '.dim'}`, `${r.ok === true ? '✓' : r.ok === false ? '✖' : '·'} ${r.text}`)));
    };
    sel.addEventListener('change', why);
    why();
    return win('EVENTS', [
      sel, out,
      h('div.actions',
        btn('Close', () => close()),
        btn('Fire now', async () => {
          const io = app.io;
          if (!io?.atHub) { toast('Fire events from the hub.'); return; }
          close();
          const hubAt = io.atHub;
          await playEvent(g, io, g.content.eventIndex[sel.value]);
          io.atHub = hubAt;
          refreshHub(app);
        }, { cls: 'on', title: 'Plays it now, whatever its conditions say' })),
    ], { cls: 'wide' });
  });
}

// ── skip turns: the bot plays them ──
async function skip(app, n) {
  const io = app.io;
  const g = app.game;
  if (!io?.atHub) return;
  const goal = g.state.absTurn + n;
  const bot = new BotIO(g, mulberry(Date.now() & 0xffff), { noqte: true });
  const names = Object.getOwnPropertyNames(BotIO.prototype).filter((k) => k !== 'constructor' && k !== 'r' && typeof io[k] === 'function');
  const own = Object.fromEntries(names.filter((k) => Object.prototype.hasOwnProperty.call(io, k)).map((k) => [k, io[k]]));
  const restore = () => { for (const k of names) { if (k in own) io[k] = own[k]; else delete io[k]; } };
  for (const k of names) io[k] = (...a) => bot[k](...a);
  io.ending = async (m) => { restore(); return io.ending(m); };
  io.hub = async (model) => {
    if (g.state.absTurn >= goal || g.state.time.phase === 'ended') { restore(); toast(`Skipped to ${g.dateShort()}.`); return io.hub(model); }
    return bot.hub(model);
  };
  toast(`Skipping ${n} turn(s)…`);
  const { model, resolve } = io.atHub;
  io.atHub = null;
  resolve(await bot.hub(model));
}
