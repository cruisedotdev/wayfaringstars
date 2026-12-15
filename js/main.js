// Boot: build content, route between title / game, own the save slot.
import { buildContent } from './content/index.js';
import { Game, SAVE_VERSION } from './engine/game.js';
import { runGame } from './engine/flow.js';
import { WebIO } from './ui/webio.js';
import { titleScreen, codexScreen, settingsScreen } from './ui/screens.js';
import { loadSettings, applySettings, readSlot, writeSlot, lastSlot, slotMeta } from './ui/store.js';
import { alertBox, h, win, btn, modal } from './ui/dom.js';
import { phaseLabel, dateLabel } from './engine/calendar.js';
import { installDev } from './ui/dev.js';
import { installSfx } from './ui/sfx.js';

const app = {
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

  async startNew(pathId, slot) {
    const game = Game.create(app.content, pathId);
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
    app.slot = Number(slot);
    await app.run(new Game(app.content, state));
  },

  continueLast() { const s = lastSlot(); if (s) app.continueSlot(s); },

  async importState(state, slot) {
    await writeSlot(slot, state, { pathId: state.pathId, name: state.name, label: state.time.phase === 'pre' ? 'Prologue' : `${phaseLabel(state)} · ${dateLabel(state)}`, ended: state.time.phase === 'ended' });
    await app.continueSlot(slot);
  },

  async run(game) {
    app.game = game;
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
    h('textarea', { readonly: true }, `${err.stack || err}\n\npath=${game.state.pathId} phase=${game.state.time.phase} year=${game.state.time.year} turn=${game.state.time.turn} step=${game.state.time.step}`),
    h('div.actions', btn('Back to title', () => close(), { cls: 'on' })),
  ]), { dismissable: false });
}

function boot() {
  installSfx(app.settings);
  applySettings(app.settings);
  try {
    app.content = buildContent();
  } catch (err) {
    console.error(err);
    document.getElementById('stage').append(h('pre', { style: { padding: '20px', color: '#ffb3a6', whiteSpace: 'pre-wrap' } }, `Content failed to load:\n\n${err.stack || err}`));
    return;
  }
  installDev(app);
  window.WFS = app; // handy in the console
  titleScreen(app);
}

boot();
export default app;
export { slotMeta };
