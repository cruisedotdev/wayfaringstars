// WebIO: the browser implementation of the engine's io contract (see js/engine/flow.js).
// Story scenes play 17776-style: big type, one beat per click, room to breathe.
import { h, clear, win, btn, toast, modal, modalOpen, sleep, alertBox, confirmBox, wobbly } from './dom.js';
import { renderHub } from './hub.js';
import { RaceView } from './race.js';
import { startRaceMusic } from './racemusic.js';
import { music } from './music.js';
import { score } from './score.js';
import { qteWidget } from './qte.js';
import { heartWidget } from './heart.js';
import { chessWidget } from './chess.js';
import { voteWidget, voteRecord, voteFromRecord } from './vote.js';
import { careerSummaryView } from './summary.js';
import { summitFinale } from './finale.js';
import { phaseLabel, dateLabel } from '../engine/calendar.js';
import { recordEnding, exportCode, writeSlot, slotMeta } from './store.js';
import { renderEvening, mailModal, diaryModal, recapModal, mailButtonLabel } from './life.js';
import { sfx, effectSounds } from './sfx.js';
import { isKey, choiceOf, keyName, keyed, choiceKey } from './keys.js';
import { shimmer, tinted } from './khan/shimmer.js';
import { recall } from './khan/recall.js';
import { playFx, playWidget, stopFx, syncHum } from './khan/stage.js';
import { knows } from './khan/knows.js';
import { wrong } from './khan/wrong.js';
import { cue } from './khan/cue.js';
import { outside } from './khan/outside.js';
import { leak } from './khan/leak.js';
import { lost } from './khan/lost.js';
import { haunt } from './khan/haunt.js';

export class WebIO {
  constructor(app, game) {
    this.app = app;
    this.game = game;
    this.stage = document.getElementById('stage');
    this.story = null;
    this.dirty = false;
    this.skip = false;
    this.auto = app.settings.textMode === 'auto';
    this.pending = null; // resolver of the current advance-wait
    this.race = null;
    this.renderTopbar();
    this._keys = (e) => {
      if (!isKey(e, 'skip', { loose: true })) return;
      if (e.type === 'keyup') this.skip = false;
      else if (!modalOpen()) { this.skip = true; this.flush(); }
    };
    document.addEventListener('keydown', this._keys);
    document.addEventListener('keyup', this._keys);
    window.addEventListener('blur', () => { this.skip = false; });
    score.bind(this);
  }

  get settings() { return this.app.settings; }

  // ───────────── chrome ─────────────
  renderTopbar() {
    score.update();
    syncHum(this);
    const s = this.game.state;
    const bar = document.getElementById('topbar');
    clear(bar);
    const unread = (s.inbox || []).filter((m) => !m.read).length;
    if (this._unread != null && unread > this._unread) sfx.play('mail', { gap: 400 });
    this._unread = unread;
    // Deaf (Silence): the game's own sounds come through as if under water.
    sfx.setMuffled(s.traits.some((t) => this.game.content.traits[t]?.race?.noiseImmune));
    bar.append(
      h('span.brand', 'WAYFARING STARS'),
      h('span.when', s.time.phase === 'pre' ? `${s.name} · Before` : `${s.name} · ${phaseLabel(s)} · ${dateLabel(s)}`),
      h('span.menu',
        s.time.phase !== 'pre' ? btn(mailButtonLabel(this.game), async () => { const read = mailModal(this.game); leak.mail(this); await read; this.renderTopbar(); }, { cls: 'pixel ghost' + (s.inbox?.some((m) => !m.read) ? ' unread' : ''), title: 'Keitai mail, on your flip phone' }) : null,
        s.time.phase !== 'pre' ? btn('DIARY', () => diaryModal(this.game), { cls: 'pixel ghost', title: 'Her diary' }) : null,
        btn('LOG', () => this.showLog(), { cls: 'pixel ghost', title: 'Recent events and past scenes' }),
        btn('SAVE', () => this.showSave(), { cls: 'pixel ghost', title: 'Save slot and export code' }),
        btn('OPTIONS', () => this.app.openSettings(), { cls: 'pixel ghost' }),
        btn('MENU', async () => { if (await confirmBox('RETURN TO TITLE', 'Anything since the last autosave at the start of this turn will be lost.', 'Return')) this.app.reloadToTitle(); }, { cls: 'pixel ghost' }),
      ),
    );
    wrong.topbar(this, bar);
    leak.topbar(this, bar);
    lost.topbar(this, bar);
  }

  // LOG: every scene, action and result, newest first. Entries with a transcript reopen the scene.
  async showLog(ref = null) {
    const s = this.game.state;
    const backlog = s.backlog || [];
    const byRef = new Map(backlog.map((r) => [r.ref, r]));
    await modal((close) => {
      const body = h('div');
      const list = () => {
        clear(body);
        const rows = s.log.slice().reverse().map((l) => {
          const rec = l.ref != null ? byRef.get(l.ref) : null;
          return rec
            ? h('div.logrow.open', { tabindex: 0, role: 'button', title: 'Reread this scene', onclick: () => view(rec), onkeydown: (e) => { if (e.key === 'Enter') view(rec); } }, h('span.d', l.date), l.text, h('span.go', ' ›'))
            : h('div.logrow', h('span.d', l.date), l.text);
        });
        body.append(
          h('p.dim', backlog.length ? 'Entries marked › open the full scene. The last 40 scenes are kept.' : 'Nothing has happened yet.'),
          h('div.log', { style: { maxHeight: '60vh' } }, rows),
          h('div.actions', btn('Close', () => close())));
      };
      const view = (rec) => {
        clear(body);
        body.append(
          h('div.scene-head', h('span.st', rec.title || ''), h('span.ss', [rec.date, rec.sub].filter(Boolean).join(' · '))),
          h('div.transcript', { style: { maxHeight: '60vh' } }, rec.lines.map(transcriptLine)),
          h('div.actions', btn('‹ Back to log', list), btn('Close', () => close())));
      };
      const start = ref != null && byRef.get(ref);
      if (start) view(start); else { list(); leak.log(this, body); }
      return win('LOG', body);
    });
  }

  // A disc component's box (engine/components.js wfs.ui.modal): resolves with the button's index.
  componentModal(spec = {}) {
    const buttons = [].concat(spec.buttons || ['OK']);
    return modal((close) => win(spec.title || 'DISC', [
      ...String(spec.text || '').split('\n').map((t) => h('p', t)),
      h('div.actions', buttons.map((b, i) => btn(String(b), () => close(i), { cls: i === buttons.length - 1 ? 'on' : '' }))),
    ]), { dismissable: false });
  }

  async showSave() {
    if (this.app.test) { toast('Test runs aren’t saved.', 'info'); return; }
    const s = this.game.state;
    const code = await exportCode(s);
    const meta = slotMeta()[this.app.slot];
    await modal((close) => win('SAVE', [
      h('p', `Autosaving to slot ${this.app.slot} at the start of every turn and in the hub.`, meta ? h('span.dim', ` Last save: ${new Date(meta.updated).toLocaleString()}.`) : null),
      h('p.dim', 'Export code. Paste it into IMPORT on the title screen, on any device:'),
      h('textarea', { readonly: true, onfocus: (e) => e.target.select() }, code),
      h('div.actions',
        btn('Copy code', async () => { try { await navigator.clipboard.writeText(code); toast('Copied.'); } catch { toast('Couldn’t copy. Select the text and copy it yourself.'); } }),
        btn('Download file', () => {
          const a = h('a', { href: URL.createObjectURL(new Blob([code], { type: 'text/plain' })), download: `wayfaring-${s.pathId}-${s.time.year}.wfs` });
          document.body.appendChild(a); a.click(); a.remove();
        }),
        btn('Close', () => close(), { cls: 'on' })),
    ]));
  }

  scrollDown() {
    requestAnimationFrame(() => { this.stage.scrollTop = this.stage.scrollHeight; });
  }

  // Wait for the player to advance: a click or an `advance` key (keys.js); the `skip` key or SKIP
  // fast-forwards; AUTO times out.
  waitAdvance(label = 'CONTINUE', force = false) {
    this.dirty = false;
    if (!force && (this.skip || this.settings.textMode === 'instant')) return Promise.resolve();
    return new Promise((resolve) => {
      const ind = h('div.adv', label);
      document.body.appendChild(ind);
      let timer = null;
      const done = () => {
        if (this.pending !== done) return;
        this.pending = null;
        clearTimeout(timer);
        ind.remove();
        this.stage.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKey);
        resolve();
      };
      const onClick = (e) => { if (e.target.closest('button, a, input, select, textarea')) return; done(); };
      const onKey = (e) => {
        if (modalOpen() || e.repeat && e.key !== 'Enter') return;
        if (isKey(e, 'advance')) { e.preventDefault(); done(); }
      };
      this.pending = done;
      this.stage.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
      if (this.auto && !force) timer = setTimeout(done, this.settings.autoDelay);
    });
  }

  flush() { if (this.pending) this.pending(); }

  ensureStory() {
    if (!this.story || !this.story.isConnected) {
      clear(this.stage);
      this.story = h('div.story');
      this.stage.append(this.story, this.storyTools());
    }
    return this.story;
  }

  storyTools() {
    const auto = btn('AUTO', () => { this.auto = !this.auto; auto.classList.toggle('on', this.auto); if (this.auto) this.flush(); }, { cls: 'small' + (this.auto ? ' on' : ''), title: 'Advance automatically' });
    const skip = btn('SKIP »', () => { this.skip = !this.skip; skip.classList.toggle('on', this.skip); if (this.skip) this.flush(); }, { cls: 'small' });
    keyed(skip, () => `Fast-forward to the next choice${keyName('skip') ? ` (or hold ${keyName('skip')})` : ''}`, 'title');
    this.skipBtn = skip;
    return h('div.story-tools', auto, skip);
  }

  // ───────────── scenes ─────────────
  async sceneStart(meta) {
    cue.stop();
    leak.screen();
    this.renderTopbar();
    this.story = null;
    const st = this.ensureStory();
    this.sceneMeta = meta;
    this.rec = { title: meta.title || '', sub: meta.sub || '', date: this.game.dateShort(), kind: meta.kind || 'story', lines: [], picked: null };
    const isStory = meta.card && meta.kind !== 'action';
    if (isStory && this.skipBtn && !this.settings.skipSeen) { this.skip = false; this.skipBtn.classList.remove('on'); }
    if (isStory) {
      const tc = h('div.titlecard', h('div.tt', meta.tint ? { style: { color: meta.tint } } : {}, meta.title), meta.sub ? h('div.ts', meta.sub) : null);
      st.append(tc);
      if (!this.skip) sfx.play('card');
      await this.waitAdvance('BEGIN', !this.skip);
      tc.remove();
    }
    st.append(h('div.scene-head', h('span.st', meta.title || ''), h('span.ss', meta.sub || (meta.kind === 'action' ? dateLabel(this.game.state) : ''))));
  }

  async sceneEnd() {
    if (this.dirty) await this.waitAdvance();
    this.story = null; cue.stop();
    if (document.body.classList.contains('khan-dream')) stopFx(this, 'scene');
    this.archive();
  }

  // Store the finished scene in the save's backlog and give it a LOG entry that links to it.
  archive() {
    const rec = this.rec;
    this.rec = null;
    if (!rec || !rec.lines.length) return;
    const s = this.game.state;
    s.backlog ||= [];
    s.backlogSeq = (s.backlogSeq || 0) + 1;
    const ref = s.backlogSeq;
    s.backlog.push({ ref, title: rec.title, sub: rec.sub, date: rec.date, kind: rec.kind, lines: rec.lines });
    if (s.backlog.length > BACKLOG_MAX) s.backlog.splice(0, s.backlog.length - BACKLOG_MAX);
    let text = rec.title || 'SCENE';
    if (rec.picked) {
      const said = /^[“"]/.test(rec.picked);
      const t = clip(rec.picked.replace(/^[“"]|[”"]$/g, ''), 60);
      text += said ? `: you said “${t}”` : `: ${t}`;
    }
    else if (rec.kind === 'action' && rec.fx) text += `: ${clip(rec.fx, 70)}`;
    this.game.log(text, { ref });
  }

  record(entry) { if (this.rec) this.rec.lines.push(entry); }

  async line(l) {
    // Mid-race (a quicktime event's first-time note): into the commentary, not over the race.
    if (this.race) { this.race.appendComm(l.text, l.style === 'sys' ? 'sys' : 'dim'); return; }
    const st = this.ensureStory();
    let el;
    if (l.style === 'say' && l.speaker) {
      el = h(`div.ln.say${l.intrude ? '.intrude' : ''}`, h('span.who', { style: { color: l.speaker.color }, 'data-by': l.speaker.id }, l.speaker.short), l.intrude ? wobbly(l.text) : l.speaker.tint ? tinted('span.what', l.text, l.speaker.tint) : h('span.what', l.text));
      this.record({ s: 'say', who: l.speaker.short, c: l.speaker.color, t: l.text, x: l.intrude ? 1 : 0, ...(l.speaker.tint ? { tc: l.speaker.tint } : {}) });
    } else if (l.style === 'pause') {
      st.append(h('div.ln.pause'));
      this.record({ s: 'pause' });
      this.scrollDown();
      return;
    } else {
      el = l.tint ? tinted(`div.ln.${l.style || 'narr'}`, l.text, l.tint) : h(`div.ln.${l.style || 'narr'}`, l.text);
      this.record({ s: l.style || 'narr', t: l.text, ...(l.tint ? { tc: l.tint } : {}) });
    }
    st.append(el); cue.line();
    if (!this.skip) {
      if (l.style === 'say' && l.speaker) sfx.voice(l.speaker.id, l.text);
      else if (l.style === 'sys') sfx.play('sys');
      else sfx.play('narr');
    }
    wrong.line(this, el);
    leak.line(this, el);
    haunt.line(this, el);
    this.scrollDown();
    this.dirty = true;
    await this.waitAdvance();
  }


  async card(c) {
    const st = this.ensureStory();
    st.append(h(`div.card${c.kind ? '.' + c.kind : ''}`, c.kind === 'romance' ? h('div.ck', '♥') : c.kind === 'milestone' ? h('div.ck', 'UNLOCKED') : null, h('div.ct', c.title), c.sub ? h('div.cs', c.sub) : null, (c.lines || []).map((l) => tinted('div.cq', l.text, l.tint))));
    this.record({ s: 'card', t: c.title, sub: c.sub || '', ...(c.lines?.length ? { q: c.lines } : {}) });
    sfx.play(c.kind === 'romance' ? 'romance' : c.kind === 'milestone' ? 'milestone' : 'card');
    this.scrollDown();
    this.dirty = true;
    await this.waitAdvance('CONTINUE', true);
  }

  async effects(lines) {
    if (!lines?.length) return;
    if (this.race) { this.race.appendComm(lines.map((l) => l.text).join(' · '), 'fx'); return; }
    const st = this.ensureStory();
    st.append(h('div.fx', lines.map((l) => h(`span.${l.tone || 'info'}`, l.text))));
    if (!this.skip) effectSounds(lines);
    this.record({ s: 'fx', fx: lines.map((l) => [l.text, l.tone || 'info']) });
    if (this.rec && !this.rec.fx) this.rec.fx = lines.map((l) => l.text).join(' · ');
    this.scrollDown();
    this.dirty = true;
  }

  async check(c) {
    const st = this.ensureStory();
    st.append(h('div.check', h('span.dim', `${c.label} · ${Math.round(c.chance * 100)}% `), h(`b.${c.success ? 'up' : 'down'}`, c.success ? 'SUCCESS' : 'FAILED')));
    this.record({ s: 'check', t: `${c.label} · ${Math.round(c.chance * 100)}%`, ok: !!c.success });
    sfx.play(c.success ? 'checkOk' : 'checkFail');
    this.scrollDown();
    this.dirty = true;
  }

  choose({ prompt, options }) {
    const st = this.ensureStory();
    this.skip = false;
    if (this.skipBtn) this.skipBtn.classList.remove('on');
    return new Promise((resolve) => {
      const box = h('div.choices', prompt ? h('div.prompt', prompt) : null);
      const pick = (i) => {
        document.removeEventListener('keydown', onKey);
        knows.chose(i);
        sfx.play('select');
        box.replaceWith(h('div.chosen', '› ', options[i].text, options[i].tag ? h(`span.vtag-chosen.${options[i].tagTone || 'other'}`, ` · ${options[i].tag}`) : null));
        this.record({ s: 'chosen', t: options[i].tag ? `${options[i].text} · ${options[i].tag}` : options[i].text });
        if (this.rec && !this.rec.picked) this.rec.picked = options[i].text;
        this.dirty = false;
        resolve(i);
      };
      const me = this.game.speaker(this.game.state.speaker);
      const buttons = options.map((o, i) => {
        const meta = [];
        if (o.odds != null) meta.push(`${o.checkLabel || 'Check'} · ${Math.round(o.odds * 100)}%`);
        if (o.hint) meta.push(o.hint);
        if (o.locked && o.lockStyle === 'inner') return innerLockButton(i, o, meta, me);
        if (o.locked && o.reason) meta.push(`LOCKED: ${o.reason}`);
        const b = h('button.btn', { type: 'button', 'data-sfx': 'none', disabled: o.locked || null, onclick: () => pick(i), class: o.light ? 'light' : null, style: o.light ? { '--light': o.light } : null },
          keyed(h('span.k'), () => choiceKey(i + 1)), o.text, o.tag ? h(`span.vtag.${o.tagTone || 'other'}`, o.tag) : null, meta.length ? h('span.meta', meta.join(' · ')) : null);
        return o.eejee && !o.locked ? shimmer(b, o.eejee, this) : b;
      });
      box.append(...buttons);
      knows.watch(buttons, options.map((o) => o.text));
      const onKey = (e) => {
        if (modalOpen()) return;
        const n = choiceOf(e);
        if (!(n >= 1 && n <= options.length)) return;
        e.preventDefault();
        if (!options[n - 1].locked) pick(n - 1);
        else buttons[n - 1].reveal?.();
      };
      document.addEventListener('keydown', onKey);
      st.append(box);
      leak.choices(this, box);
      this.scrollDown();
    });
  }

  // A noise quicktime event (engine/qte.js). Stops skip, like a choice does.
  async qte(spec) {
    this.skip = false;
    if (this.skipBtn) this.skipBtn.classList.remove('on');
    if (this.race) return this.race.qte(spec);
    const st = this.ensureStory();
    const w = qteWidget(spec, this.stage);
    st.append(w.el);
    this.scrollDown();
    w.start();
    const out = await w.promise;
    this.record({ s: 'qte', t: spec.caption, r: w.label, tone: w.tone });
    this.dirty = true;
    return out;
  }

  // The heartbeat quicktime (engine/heart.js). Not during a race (there's no story pane to put it in).
  async heart(spec) {
    if (this.race) return undefined;
    this.skip = false;
    if (this.skipBtn) this.skipBtn.classList.remove('on');
    const st = this.ensureStory();
    const w = heartWidget(spec, this.stage);
    st.append(w.el);
    this.scrollDown();
    w.start();
    const out = await w.promise;
    for (const t of spec.intro || []) this.record({ s: 'dim', t });
    this.record({ s: 'qte', t: spec.caption, r: w.label, tone: w.tone });
    this.dirty = true;
    return out;
  }

  // The chess read before a big race (engine/chess.js): the board in the story pane. Stops skip,
  // like a choice does.
  async chess(spec) {
    if (this.race) return undefined;
    this.skip = false;
    if (this.skipBtn) this.skipBtn.classList.remove('on');
    const st = this.ensureStory();
    const w = chessWidget(spec);
    st.append(w.el);
    this.scrollDown();
    w.start();
    const out = await w.promise;
    this.record({ s: 'qte', t: `${spec.title} · ${spec.puzzle.name}`, r: w.label, tone: w.tone });
    this.record({ s: 'narr', t: out.solved ? spec.passText : spec.failText });
    this.dirty = true;
    return out;
  }

  // Agnes Khan's effects, small games and whole other hubs (ui/khan).
  async fx(name, args) { return playFx(this, name, args); }
  async widget(name, spec) {
    this.skip = false; cue.stop();
    if (this.skipBtn) this.skipBtn.classList.remove('on');
    return playWidget(this, name, spec);
  }

  // A committee vote (engine/scenes.js voteBeat): the hemicycle, the houses one at a time.
  async vote(spec) {
    const st = this.ensureStory();
    const instant = this.skip || this.settings.textMode === 'instant';
    const w = voteWidget(spec, { instant, sound: (n) => { if (!this.skip) sfx.play(n); } });
    st.append(w.el);
    this.scrollDown();
    w.start();
    await w.promise;
    this.record(voteRecord(spec));
    this.scrollDown();
    this.dirty = true;
    await this.waitAdvance();
  }

  async notify(text) {
    const big = /^(NEW YEAR|ASCENSION|WORLD|BET|INJURED)/.test(text);
    toast(text, big ? 'big' : 'info');
  }

  async checkpoint() {
    this.renderTopbar();
    const s = this.game.state;
    for (const n of s.notices.splice(0)) toast(n.text, n.kind);
    if (this.app.test) return; // test runs never save
    try {
      await writeSlot(this.app.slot, s, { pathId: s.pathId, name: s.name, disc: s.disc?.title || null, diff: s.difficulty || 'standard', label: s.time.phase === 'pre' ? 'Prologue' : `${phaseLabel(s)} · ${dateLabel(s)}`, ended: s.time.phase === 'ended' });
    } catch (e) {
      toast(`Autosave failed: ${e.message}`, 'big');
    }
  }

  // ───────────── hub ─────────────
  hub(model) {
    this.story = null;
    this.renderTopbar();
    return new Promise((resolve) => {
      // Kept for test mode (ui/testmode.js), which can act at the hub from outside.
      this.atHub = { model, resolve: (v) => { this.atHub = null; resolve(v); } };
      renderHub(this, model, this.atHub.resolve);
    });
  }

  // ───────────── evening & month end ─────────────
  evening(model) {
    this.story = null;
    this.renderTopbar();
    return new Promise((resolve) => renderEvening(this, model, resolve));
  }

  async recap(model) {
    this.story = null;
    await recapModal(this.game, model);
  }

  // ───────────── racing ─────────────
  async raceStart(view, paddock) {
    this.story = null;
    this.lastPaddock = paddock;
    this.race = new RaceView(this, view, paddock);
    this.raceMusic = startRaceMusic(this, view.race, paddock, this.race.root);
    await this.race.paddock();
  }
  raceDecision(view, options) { return this.race.decide(view, options); }
  // The race is broken off mid-way (a story event takes over): drop the race view.
  async raceAbort() { this.race = null; this.raceMusic?.end(1.5); }
  // …and picked up again after the scene (no paddock this time).
  async raceResume(view) {
    this.story = null;
    this.race = new RaceView(this, view, this.lastPaddock || []);
    this.raceMusic = startRaceMusic(this, view.race, this.lastPaddock || [], this.race.root);
  }
  racePhase(view, lines, opts) { return this.race.phase(view, lines, opts); }
  // The theme fades out as the result comes up.
  async raceResult(result, summary) {
    this.raceMusic?.end(3.5);
    await this.race.result(result, summary);
    this.race = null;
  }

  // ───────────── reviews & endings ─────────────
  review(m) {
    this.story = null;
    clear(this.stage);
    const s = this.game.state;
    return new Promise((resolve) => {
      const page = h('div.review');
      if (m.kind === 'program') {
        page.append(
          h('div.center.dim.pixel', { style: { fontSize: '22px' } }, m.due ? `WS PROGRAM · YEAR ${m.year} · ${m.due.toUpperCase()} DEADLINE` : `WS PROGRAM · YEAR ${m.year} REVIEW`),
          h(`div.verdict.${m.pass ? 'pass' : 'fail'}`, m.pass ? 'CONTINUE' : 'EXPELLED'),
          win('REQUIREMENTS', h('ul.checklist', m.items.map((it) => h('li', h(`span.${it.ok ? 'up' : 'down'}`, it.ok ? '[✓] ' : '[✗] '), it.label)))),
          win('THE YEAR', h('div.kv',
            h('span.k', 'Starts'), h('span', m.summary.starts),
            h('span.k', 'Wins'), h('span', m.summary.wins),
            h('span.k', 'Graded wins'), h('span', `${m.summary.gradedWins} (G1 ${m.summary.g1Wins})`),
            h('span.k', 'G1 top-3'), h('span', m.summary.g1Top3))),
          h('p.dim.center', m.pass
            ? (m.final ? 'You’ve finished the Program. What happens next is up to you.' : 'The board signs off without looking up. You have another year.')
            : 'The board says it’s sorry. Your seat goes to someone else. The tracks are still open to anyone who can pay the entry fee.'),
          h('div.center', btn('CONTINUE', () => resolve(0), { cls: 'pixel on' })),
        );
      } else {
        page.append(
          h('div.center.dim.pixel', { style: { fontSize: '22px' } }, `END OF CAREER YEAR ${m.year} · AGE ${s.age}`),
          h('div.verdict.pass', m.forced ? 'TIME' : 'ANOTHER YEAR?'),
          careerSummaryView(this.game, m.summary),
          m.forced ? h('p.center.dim', 'Your body has made the decision for you.') : h('p.center.dim', 'Racers start to decline at 25 and must retire at 30.'),
          h('div.center.row', { style: { justifyContent: 'center', gap: '12px' } },
            m.forced ? null : btn('KEEP RACING', () => resolve(0), { cls: 'pixel on' }),
            btn('RETIRE', () => resolve(1), { cls: 'pixel' })),
        );
      }
      this.stage.append(page);
      this.stage.scrollTop = 0;
    });
  }

  async ending(m) {
    this.story = null;
    const s = this.game.state;
    recordEnding(s.pathId, m.id, { title: m.title, tier: m.tier, name: s.name, diff: s.difficulty || 'standard' });
    await this.checkpoint();
    if (m.summary?.summit) await summitFinale(this, m.summary);
    clear(this.stage);
    // Your own theme, at last: it plays over the ending screen until you leave it.
    const theme = this.game.content.records?.[s.pathId]?.song;
    if (theme && sfx.musicVolume > 0) music.play(theme, { from: 1, windUp: 0, fade: 3, crackle: false, restart: true });
    const note = this.game.path.endNote?.(this.game, recall.get());
    await new Promise((resolve) => {
      this.stage.append(h('div.ending',
        m.summary?.summit ? h('div.tier.summit', 'WORLD No.1') : null,
        h('div.tier', `${m.tier} ENDING`),
        h('div.et', m.title),
        careerSummaryView(this.game, m.summary),
        h('p.dim', `Endings found on this path: ${Object.keys((JSON.parse(localStorage.getItem('wfs.codex') || '{}'))[s.pathId] || {}).length} / ${m.total}`),
        note ? h('p.dim', note) : null,
        h('div.row', { style: { justifyContent: 'center', gap: '10px' } },
          btn('CODEX', () => this.app.openCodex(), { cls: 'pixel' }),
          btn('TITLE SCREEN', () => resolve(), { cls: 'pixel on' })),
      ));
      this.stage.scrollTop = 0;
    });
  }

  // A music cue from a scene (ui/score.js): it plays once, from here.
  async cue(url) { score.cue(url); }

  dispose() {
    stopFx(this);
    wrong.stop();
    outside.stop();
    leak.stop();
    haunt.stop();
    sfx.setMuffled(false);
    music.fadeOut(1.5);
    score.stop();
    document.removeEventListener('keydown', this._keys);
    document.removeEventListener('keyup', this._keys);
  }
}

const BACKLOG_MAX = 40;
const clip = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

// One line of a stored scene, rendered for the LOG transcript view.
function transcriptLine(r) {
  switch (r.s) {
    case 'say': return h(`div.ln.say${r.x ? '.intrude' : ''}`, h('span.who', { style: { color: r.c } }, r.who), r.x ? wobbly(r.t) : r.tc ? tinted('span.what', r.t, r.tc) : h('span.what', r.t));
    case 'pause': return h('div.ln.pause');
    case 'card': return h('div.card', h('div.ct', r.t), r.sub ? h('div.cs', r.sub) : null, (r.q || []).map((l) => tinted('div.cq', l.text, l.tint)));
    case 'fx': return h('div.fx', r.fx.map(([t, tone]) => h(`span.${tone}`, t)));
    case 'check': return h('div.check', h('span.dim', `${r.t} `), h(`b.${r.ok ? 'up' : 'down'}`, r.ok ? 'SUCCESS' : 'FAILED'));
    case 'chosen': return h('div.chosen', '› ', r.t);
    case 'qte': return h('div.ln.qte', h('span.qcap', r.t), ' ', h(`b.${r.tone || 'info'}`, r.r));
    case 'vote': { const w = voteWidget(voteFromRecord(r), { instant: true }); w.start(); return w.el; }
    default: return r.tc ? tinted(`div.ln.${r.s}`, r.t, r.tc) : h(`div.ln.${r.s}`, r.t);
  }
}

export { alertBox, sleep };

// A choice your own head won't let you take. It looks like any other choice until the cursor is
// on it: then a grey circle follows the pointer, and inside it the text is you, talking yourself
// out of it (the lockText, in the inner voice's hand).
function innerLockButton(i, o, meta, me) {
  const btn = h('button.btn.inner-lock', { type: 'button', 'aria-disabled': 'true', title: '' },
    h('span.face', keyed(h('span.k'), () => choiceKey(i + 1)), o.text, meta.length ? h('span.meta', meta.join(' · ')) : null),
    h('span.under', { 'aria-hidden': 'true' }, h('span.you', me?.short || 'YOU'), wobbly(o.reason)));
  const at = (x, y) => { btn.style.setProperty('--mx', `${x}px`); btn.style.setProperty('--my', `${y}px`); };
  btn.addEventListener('pointermove', (e) => {
    const r = btn.getBoundingClientRect();
    at(e.clientX - r.left, e.clientY - r.top);
    btn.classList.add('lit');
  });
  btn.addEventListener('pointerleave', () => btn.classList.remove('lit', 'full'));
  // Keyboard or a tap: the whole box goes grey for a moment.
  btn.reveal = () => {
    const r = btn.getBoundingClientRect();
    at(r.width / 2, r.height / 2);
    btn.classList.add('lit', 'full');
    clearTimeout(btn._t);
    btn._t = setTimeout(() => btn.classList.remove('lit', 'full'), 1600);
  };
  btn.addEventListener('click', (e) => { e.preventDefault(); if (e.pointerType !== 'mouse') btn.reveal(); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); });
  return btn;
}
