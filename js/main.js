// Boot: build content, route between title / game, own the save slot.
import { buildContent } from './content/index.js';
import { Game, SAVE_VERSION, upgradeForDisc } from './engine/game.js';
import { runGame } from './engine/flow.js';
import { WebIO } from './ui/webio.js';
import { titleScreen, codexScreen, settingsScreen } from './ui/screens.js';
import { loadSettings, applySettings, readSlot, writeSlot, lastSlot, slotMeta, initStore } from './ui/store.js';
import { isDiscPath, discIdOf, worldForDisc, getDisc } from './ui/shelf.js';
import { importScreen } from './ui/screens.js';
import * as storeLib from './ui/store.js';
import * as shelfLib from './ui/shelf.js';
import { alertBox, h, win, btn, modal } from './ui/dom.js';
import { phaseLabel, dateLabel } from './engine/calendar.js';
import { installDev } from './ui/dev.js';
import { installSfx, sfx } from './ui/sfx.js';
import { isTest, startTest } from './ui/testmode.js';
import { knows } from './ui/khan/knows.js';
import { haunt } from './ui/khan/haunt.js';

const app = {
  version: '2.2.0',
  build: '2026.12',
  content: null,
  settings: loadSettings(),
  slot: null,
  io: null,
  game: null,

  lastSlot,
  openCodex: () => codexScreen(app),
  openSettings: () => settingsScreen(app),
  reloadToTitle() { location.hash = ''; location.reload(); },

  // The world a path plays in: canon, or its disc compiled (cached for the session).
  async worldFor(pathId) {
    if (!isDiscPath(pathId)) return app.content;
    return worldForDisc(app, discIdOf(pathId));
  },

  async startNew(pathId, slot, opts = {}) {
    const world = await app.worldFor(pathId);
    if (!world) { await alertBox('MISSING DISC', 'That disc is no longer on the shelf.'); return; }
    const game = Game.create(world, pathId, undefined, { difficulty: opts.difficulty });
    haunt.began();
    app.slot = slot;
    await app.run(game);
  },

  async continueSlot(slot) {
    let state;
    try {
      state = await readSlot(slot);
      if (!state) throw new Error('That slot is empty.');
      if ((state.v ?? 1) > SAVE_VERSION) throw new Error(`This save is from a newer build (version ${state.v}; this build reads up to ${SAVE_VERSION}).`);
    } catch (e) {
      await alertBox('LOAD FAILED', e.message);
      return;
    }
    let world = app.content;
    let note = null;
    if (isDiscPath(state.pathId)) {
      const rec = await getDisc(discIdOf(state.pathId));
      const d = state.disc || {};
      if (!rec) {
        const go = await modal((close) => win('NEEDS DISC', [
          h('p', `This save needs the disc ${d.title || 'it was made with'}${d.author ? ` by ${d.author}` : ''}${d.version ? ` (version ${d.version} or newer)` : ''}.`),
          h('p.dim', 'Import the disc first: IMPORT, then Discs.'),
          h('div.actions', btn('Cancel', () => close(false)), btn('IMPORT', () => close(true), { cls: 'on' })),
        ]));
        if (go) importScreen(app, 'discs');
        return;
      }
      try {
        world = await worldForDisc(app, rec.id);
      } catch (e) {
        await alertBox('LOAD FAILED', `The disc ${rec.disc.meta.title} doesn’t load: ${e.message}`);
        return;
      }
      const now = rec.disc.meta.version;
      if (d.version && now !== d.version) {
        const changed = upgradeForDisc(state, world);
        note = `This save was made on version ${d.version} of ${rec.disc.meta.title}. It now plays on version ${now}.${changed.length ? ` (${changed.join('; ')}.)` : ''}`;
      }
    }
    app.slot = Number(slot);
    const game = new Game(world, state);
    if (note) game.notice(note);
    await app.run(game);
  },

  continueLast() { const s = lastSlot(); if (s) app.continueSlot(s); },

  async importState(state, slot) {
    await writeSlot(slot, state, { pathId: state.pathId, name: state.name, disc: state.disc?.title || null, diff: state.difficulty || 'standard', label: state.time.phase === 'pre' ? 'Prologue' : `${phaseLabel(state)} · ${dateLabel(state)}`, ended: state.time.phase === 'ended' });
    await app.continueSlot(slot);
  },

  async run(game) {
    app.game = game;
    sfx.setVoices(game.content.voices);
    app.io?.dispose();
    const io = new WebIO(app, game);
    app.io = io;
    try {
      await runGame(game, io);
    } catch (err) {
      console.error(err);
      await crashReport(err, game);
    }
    io.dispose();
    app.io = null;
    app.game = null;
    titleScreen(app);
  },
};

async function crashReport(err, game) {
  await modal((close) => win('SOMETHING BROKE', [
    h('p', 'The engine hit an error. Your last autosave (start of this turn) is safe in its slot. If you report this, include the text below.'),
    h('textarea', { readonly: true }, `${err.stack || err}\n\npath=${game.state.pathId} phase=${game.state.time.phase} year=${game.state.time.year} turn=${game.state.time.turn} step=${game.state.time.step}${game.state.disc ? `\ndisc=${game.state.disc.title} ${game.state.disc.version}${game.path.components?.length ? ' (has code components)' : ''}` : ''}${(game.componentErrors || []).map((c) => `\ncomponent ${c.name || c.id}: ${c.msg}`).join('')}`),
    h('div.actions', btn('Back to title', () => close(), { cls: 'on' })),
  ]), { dismissable: false });
}

async function boot() {
  installSfx(app.settings);
  applySettings(app.settings);
  knows.install();
  haunt.install();
  try {
    app.content = buildContent();
  } catch (err) {
    console.error(err);
    document.getElementById('stage').append(h('pre', { style: { padding: '20px', color: '#ffb3a6', whiteSpace: 'pre-wrap' } }, `Content failed to load:\n\n${err.stack || err}`));
    return;
  }
  installDev(app);
  window.WFS = app; // handy in the console
  app.lib = { store: storeLib, shelf: shelfLib, Game }; // the same module instances, for the console and tools/smoke.py
  try { await initStore(); } catch (e) { console.error(e); }
  app.ready = true;
  // ?test: a test run from the editor (ui/testmode.js); afterwards, the title as usual.
  if (isTest()) { await startTest(app); return; }
  titleScreen(app);
}

boot();
export default app;
export { slotMeta };
