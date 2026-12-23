// Race screen: paddock → five decisions (gate, early, middle, corner, stretch) → result.
import { h, clear, win, bar, btn, sleep, modalOpen } from './dom.js';
import { CIRCUITS } from '../engine/races.js';
import { SEGMENTS } from '../engine/racesim.js';
import { lengthsShort, ordinal, marginText } from '../engine/util.js';
import { qteWidget } from './qte.js';
import { hearsNoise } from '../engine/qte.js';
import { sfx } from './sfx.js';
import { choiceOf, choiceKey, keyed } from './keys.js';

// Lane strip width in characters: fits the window (≈7.8px per glyph at 13px, ~34 chars of labels).
const laneWidth = (el) => Math.max(10, Math.min(44, Math.floor((el.clientWidth || 640) / 7.9) - 36));

export class RaceView {
  constructor(io, view, paddock) {
    this.io = io;
    this.game = io.game;
    this.view = view;
    this.pad = paddock;
    const r = view.race;
    const s = this.game.state;
    const stage = io.stage;
    clear(stage);
    const sensitive = hearsNoise(this.game);
    this.courseEl = h('div.course');
    this.lanesEl = h('div.lanes');
    this.commEl = h('div.commentary');
    this.youEl = h('div');
    this.ctrlEl = h('div');
    this.segTitle = h('span.sub', '');
    this.root = h('div.race',
      h('div.rhead',
        h('div', h('div.dim.pixel', { style: { fontSize: '20px' } }, `${r.grade === 'allowance' ? '1-WIN CLASS' : r.grade.toUpperCase()}${r.marquee ? ' · ★ MARQUEE' : ''}${r.intl ? ` · ${r.country || CIRCUITS[r.circuit] || r.circuit}` : ''}`), h('div.rname', r.name)),
        h('div.rmeta',
          h('div', `${r.course || ''} · ${r.surface === 'dirt' ? 'Dirt' : 'Turf'} ${r.distance}m · ${this.game.content.distNames[r.distCat]}`),
          h('div', `${paddock.length} runners · ${this.game.dateShort()}`),
          sensitive ? h('div.warn', `Crowd noise ${'▮'.repeat(Math.ceil(r.noise || 1))}${'▯'.repeat(Math.max(0, 4 - Math.ceil(r.noise || 1)))}`) : null)),
      h('div.grid',
        h('div', win('COURSE', this.courseEl), win('THE FIELD', this.lanesEl), win('DECISION', this.ctrlEl, { sub: this.segTitle })),
        h('div', win('YOU', this.youEl), win('CALL', this.commEl, { sub: 'race commentary' }))));
    stage.append(this.root);
    this.drawTrack(view);
    stage.scrollTop = 0;
  }

  // ── drawing ──
  drawTrack(view) {
    this.view = view;
    const D = view.distance;
    const W = Math.max(24, Math.min(60, Math.floor((this.courseEl.clientWidth || 600) / 7.9) - 1));
    const ticks = new Set(SEGMENTS.slice(0, -1).map((sg) => Math.round(sg.end * (W - 1))));
    let line = '';
    for (let i = 0; i < W; i++) line += i === 0 ? '├' : i === W - 1 ? '┤' : ticks.has(i) ? '┼' : '─';
    const marks = Array(W).fill(' ');
    const me = view.runners.find((x) => x.isPlayer);
    const lead = view.runners[0];
    const col = (pos) => Math.max(0, Math.min(W - 1, Math.round((Math.min(pos, D) / D) * (W - 1))));
    marks[col(lead.pos)] = '▲';
    marks[col(me.pos)] = '◆';
    const left = Math.max(0, D - lead.pos);
    clear(this.courseEl).append(
      h('div', 'START', ' '.repeat(W - 11), 'FINISH'),
      h('div', line),
      h('div', marks.join('')),
      h('div.dim', `▲ leader  ◆ you   ·  ${left > 0 ? `${Math.round(left)}m to go` : 'finished'}`));

    // lanes
    const LANE_W = laneWidth(this.lanesEl);
    const maxGap = Math.max(10, Math.min(70, Math.max(...view.runners.map((x) => x.gapM || 0))));
    const scale = maxGap / (LANE_W - 1);
    const rows = view.runners.map((x) => {
      const c = LANE_W - 1 - Math.round(Math.min(x.gapM || 0, maxGap) / scale);
      const glyph = x.isPlayer ? '◆' : x.cast ? '●' : 'o';
      const lane = '·'.repeat(Math.max(0, c)) + glyph + ' '.repeat(Math.max(0, LANE_W - 1 - c));
      const name = (x.isPlayer ? 'YOU' : x.name).slice(0, 18).padEnd(18);
      const gl = lengthsShort(x.gapM || 0);
      const gap = x.place === 1 || gl === '—' ? '  —  ' : `+${gl}`.padStart(5);
      const st = this.game.content.styles[x.style]?.short || '';
      const status = x.status?.length ? ` ${x.status.join(' ')}` : '';
      return h('div', { class: x.isPlayer ? 'me' : x.cast ? 'cast' : null, style: { color: !x.isPlayer && x.cast ? x.color : null } },
        `${String(x.place).padStart(2)} ${lane} ${name} ${gap} ${st}${status}`);
    });
    clear(this.lanesEl).append(...rows);

    // you
    const sty = this.game.content.styles[this.game.state.style];
    clear(this.youEl).append(
      h('div.row', h('span.pixel.hi', { style: { fontSize: '40px', lineHeight: '1' } }, ordinal(me.place)), h('span.dim', `of ${view.runners.length}`), h('span.grow'), h('span.dim', sty?.name || '')),
      h('div.meter-row', h('span.dim', 'Stamina'), bar(me.hp ?? 1, { cls: (me.hp ?? 1) < 0.25 ? 'danger' : '' }), h('span.v', `${Math.round((me.hp ?? 1) * 100)}%`)),
      h('div.status-pills', (me.status || []).map((t) => h('span.tag.bad', t))));
  }

  appendComm(text, style = 'call') {
    this.commEl.append(h(`div.c.${style}`, text));
    this.commEl.scrollTop = this.commEl.scrollHeight;
  }

  // ── phases ──
  paddock() {
    const s = this.game.state;
    this.segTitle.textContent = 'THE PADDOCK';
    const rows = this.pad.slice().sort((a, b) => a.gate - b.gate).map((p) => h(`tr${p.isPlayer ? '.me' : ''}`,
      h('td.num', p.gate),
      h('td', { style: { color: !p.isPlayer && p.cast ? p.color : null } }, p.isPlayer ? `${p.name} (you)` : p.name),
      h('td.dim', this.game.content.styles[p.style]?.short || ''),
      h('td.num', `${p.odds}×`),
      h('td.num.dim', `#${p.fav}`)));
    this.appendComm(`They’re in the paddock for the ${this.view.race.name}.`, 'dim');
    const me = this.pad.find((p) => p.isPlayer);
    this.appendComm(`You’ve drawn position ${me.gate}, ${ordinal(me.fav)} favorite at ${me.odds}×.`, 'you');
    return new Promise((resolve) => {
      clear(this.ctrlEl).append(
        h('table.paddock', h('tr', h('th', '#'), h('th', 'Runner'), h('th', 'Style'), h('th.num', 'Odds'), h('th.num', 'Fav')), rows),
        h('div.row', { style: { marginTop: '10px', justifyContent: 'flex-end' } },
          h('span.dim', { style: { fontSize: '12px' } }, `${this.game.content.styles[s.style]?.name}: ${this.game.content.styles[s.style]?.desc}`),
          btn('TO THE GATE', () => resolve(), { cls: 'pixel on' })));
    });
  }

  decide(view, options) {
    this.drawTrack(view);
    const seg = view.nextSegment;
    this.segTitle.textContent = seg ? seg.name : '';
    return new Promise((resolve) => {
      const pick = (o) => {
        document.removeEventListener('keydown', onKey);
        sfx.play('select');
        this.appendComm(`› ${o.label}`, 'dim');
        resolve(o.id);
      };
      const grid = h('div.tactics', options.map((o, i) => h(`button.btn${o.reckless ? '.reckless' : ''}`, { type: 'button', 'data-sfx': 'none', disabled: o.locked || null, onclick: () => pick(o), title: o.locked ? o.reason : o.desc },
        o.odds != null ? h('span.to', `${Math.round(o.odds * 100)}%`) : null,
        h('span.tl', keyed(h('span.k'), () => choiceKey(i + 1)), o.label),
        h('span.td', o.locked ? `LOCKED: ${o.reason}` : o.desc))));
      const onKey = (e) => {
        if (modalOpen()) return;
        const n = choiceOf(e);
        if (n >= 1 && n <= options.length && !options[n - 1].locked) { e.preventDefault(); pick(options[n - 1]); }
      };
      document.addEventListener('keydown', onKey);
      clear(this.ctrlEl).append(grid);
    });
  }

  // A segment split by a quicktime event comes in two parts: 'head' (before the segment has
  // advanced) and 'rest' (no new header).
  async phase(view, lines, { part = null } = {}) {
    const seg = SEGMENTS[Math.max(0, part === 'head' ? view.segIndex : view.segIndex - 1)];
    if (part !== 'rest') this.commEl.append(h('div.seg', `── ${seg?.name || ''} ──`));
    if (part !== 'rest' && seg === SEGMENTS[0]) sfx.play('gate');
    clear(this.ctrlEl).append(h('div.dim', 'Running…  (click to speed up)'));
    let hurry = this.io.settings.textMode === 'instant';
    const onClick = () => { hurry = true; };
    this.io.stage.addEventListener('click', onClick);
    for (const l of lines) {
      this.appendComm(l.text, l.style);
      if (!hurry) sfx.play(l.style === 'noise' ? 'crowd' : 'comm');
      if (!hurry) await sleep(l.style === 'noise' ? 700 : 420);
    }
    this.io.stage.removeEventListener('click', onClick);
    this.drawTrack(view);
  }

  // A noise quicktime event in the DECISION window, mid-segment.
  async qte(spec) {
    this.segTitle.textContent = 'NOISE';
    const w = qteWidget(spec, this.io.stage);
    clear(this.ctrlEl).append(w.el);
    w.start();
    const out = await w.promise;
    this.appendComm(`${spec.caption} ${w.label}.`, 'noise');
    if (this.io.settings.textMode !== 'instant') await sleep(900);
    return out;
  }

  result(result, summary) {
    const me = result.order.find((r) => r.isPlayer);
    const won = me.place === 1;
    this.segTitle.textContent = 'RESULT';
    sfx.play(won ? 'win' : me.place <= 3 ? 'place' : 'lose');
    const rows = result.order.slice(0, 10).map((r) => h(`tr${r.isPlayer ? '.me' : ''}`,
      h('td.num', r.place),
      h('td', { style: { color: !r.isPlayer && r.cast ? this.game.content.cast[r.id]?.color : null } }, r.isPlayer ? this.game.state.name : r.name),
      h('td.dim', r.place === 1 ? (r.time ? `${Math.floor(r.time / 60)}:${(r.time % 60).toFixed(1).padStart(4, '0')}` : '') : marginText(r.marginM)),
      h('td.num.dim', r.place === 1 ? '' : `+${lengthsShort(r.behindM)}`)));
    if (me.place > 10) rows.push(h('tr.me', h('td.num', me.place), h('td', this.game.state.name), h('td.dim', ''), h('td.num.dim', `+${lengthsShort(me.behindM)}`)));
    return new Promise((resolve) => {
      clear(this.ctrlEl).append(
        h('div.result-big', h('div.place', ordinal(me.place)), h('div.of', won ? 'WINNER' : `of ${result.order.length} · ${lengthsShort(me.behindM)} lengths back`)),
        h('table.paddock', rows),
        h('div.fx', { style: { display: 'flex', flexWrap: 'wrap', gap: '4px 6px', marginTop: '10px', fontSize: '13px' } },
          (summary.lines || []).map((l) => h(`span.tag${l.tone === 'up' ? '.good' : l.tone === 'down' ? '.bad' : ''}`, l.text))),
        h('div.row', { style: { justifyContent: 'flex-end', marginTop: '12px' } }, btn('CONTINUE', () => resolve(), { cls: 'pixel on' })));
      this.io.stage.scrollTop = 0;
    });
  }
}
