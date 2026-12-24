// The turn hub: STATUS / CONDITION / GOAL · STATS / ACTIONS · CALENDAR / RANKING / BONDS / LOG.
import { h, clear, win, bar, btn, confirmBox, modal, toast } from './dom.js';
import { CIRCUITS } from '../engine/races.js';
import { grade, viceLevel, standingLabel } from '../engine/tables.js';
import { standings, fieldFor } from '../engine/world.js';
import { qteConfig, afflicted } from '../engine/qte.js';
import { betBoard, FACILITIES, friendLevel, hubModel } from '../engine/actions.js';
import { programReview } from '../engine/progression.js';
import { turnDate } from '../engine/calendar.js';
import { fmtMoney } from '../engine/util.js';
import { stageName } from '../engine/romance.js';
import { stressTierOf, withdrawalStage, evalCond } from '../engine/conditions.js';
import { difficultyOf, noRoofs } from '../engine/difficulty.js';
import { entriesPanel, shopPanel, morningWindow, peekStack, refuseTag } from './life.js';
import { shimmer } from './khan/shimmer.js';
import { leak } from './khan/leak.js';
import { haunt } from './khan/haunt.js';

// path.shimmerAt(game, sel) → the words of tonight's command if this button is the one Eejee wants
// (Agnes Khan), else null. `sel` is the selection the button would make.
const lit = (game, sel, b, io = null) => { const w = game.path.shimmerAt?.(game, sel); return w ? shimmer(b, w, io) : b; };

const GRADE_ORDER = { G1: 0, G2: 1, G3: 2, OP: 3, allowance: 4, maiden: 5, debut: 6 };


// A panel's body: plain text (a <pre>), or { blocks: [...] }, each one of
//   { head: 'TITLE', sub? }                       a section heading
//   { text: '…', tone?: 'dim' | 'up' | 'down' }   a line
//   { rows: [{ label, sub?, value, max?, marks?: [n], tone?: 'up' | 'down', right?, tag?, tagTone? }] }
//                                                 labelled bars (value of max, 100 by default)
//   { canvas: (g2d, w, h) => void, height?, alt? } a drawing (2D context, CSS pixels)
//   { pre: '…' }                                  monospace text
//   { list: [{ name, desc?, right?, tone?, act? }] } a table: the name (or its button) in the first
//                                                 column, every row starting at the same place.
//                                                 act: { label?, run(game) → message, off?: 'why not' }
//                                                 is a button in the row (it closes the window).
function panelBody(out, ctx = null) {
  if (typeof out === 'string') return h('pre.panel-text', out);
  const blocks = out?.blocks || [];
  return h('div.panel-blocks', blocks.map((b) => {
    if (b.head) return h('div.pb-head', b.head, b.sub ? h('span.sub', b.sub) : null);
    if (b.text != null) return h(`div.pb-text${b.tone ? '.' + b.tone : ''}`, b.text);
    if (b.pre != null) return h('pre.panel-text', b.pre);
    if (b.list) {
      return h('div.pb-list', b.list.map((r) => {
        const a = r.act;
        const first = a
          ? h('button.btn.small.pb-act', { type: 'button', disabled: a.off ? true : null, title: a.off || null, onclick: () => { const msg = a.run(ctx.game); if (msg) toast(msg); ctx.close(); ctx.rerender(); } }, a.label || r.name)
          : h('span.pb-li-name', r.name ?? '');
        return h(`div.pb-li${r.tone ? '.' + r.tone : ''}${a?.off ? '.off' : ''}`, first,
          h('span.pb-li-desc', r.desc ?? '', a?.off ? h('span.pb-li-off', ` ${a.off}`) : null),
          h('span.pb-li-right', r.right ?? ''));
      }));
    }
    if (b.rows) {
      return h('div.pb-rows', b.rows.map((r) => {
        const max = r.max ?? 100;
        const marks = (r.marks || []).map((m) => h('b.mk', { style: { left: `${Math.max(0, Math.min(1, m / max)) * 100}%` } }));
        const fill = h('i', { style: { width: `${(Math.max(0, Math.min(1, (r.value ?? 0) / max)) * 100).toFixed(1)}%` } });
        return h(`div.pb-row${r.tone ? '.' + r.tone : ''}`,
          h('div.pb-label', h('span.pb-name', r.label), r.sub ? h('span.pb-sub', r.sub) : null),
          h('div.pb-bar', fill, ...marks),
          h('div.pb-right', r.right ?? '', r.tag ? h(`span.pb-tag${r.tagTone ? '.' + r.tagTone : ''}`, r.tag) : null));
      }));
    }
    if (b.canvas) {
      const c = h('canvas.pb-canvas', { 'aria-label': b.alt || null, role: b.alt ? 'img' : null });
      const H = b.height || 360;
      const draw = () => {
        const dpr = window.devicePixelRatio || 1;
        const W = Math.max(280, c.clientWidth || 860);
        // Fits a short window: never taller than the screen leaves room for.
        const hh = Math.min(b.aspect ? Math.round(W * b.aspect) : H, Math.max(320, window.innerHeight - 260));
        c.style.height = `${hh}px`;
        c.width = Math.round(W * dpr);
        c.height = Math.round(hh * dpr);
        const g = c.getContext('2d');
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        try { b.canvas(g, W, hh); } catch (e) { console.error(e); }
      };
      requestAnimationFrame(draw);
      return c;
    }
    return null;
  }));
}

export function renderHub(io, model, resolve) {
  const game = io.game;
  const s = game.state;
  const ui = (io.hubUi ||= { sel: null, rankTab: null, logTab: 'log', betRace: null });
  if (ui.turnKey !== s.absTurn) { ui.sel = null; ui.betRace = null; ui.turnKey = s.absTurn; }
  const stage = io.stage;
  clear(stage);

  const act = (id) => model.actions.find((a) => a.id === id);
  const choose = (sel) => { clear(stage); resolve(sel); };

  // ── column 1 ──
  const house = game.content.houses[s.house];
  const status = win('STATUS', [
    h('div.pixel.hi', { style: { fontSize: '30px', lineHeight: '1' } }, s.name),
    h('div.dim', { style: { marginBottom: '8px' } }, `${house?.short || house?.name || '—'} · `,
      h('span', { title: STANDING_DESC(game), style: { cursor: 'help' } }, `Standing: ${standingLabel(game.content, s.m.standing)} (${s.m.standing > 0 ? '+' : ''}${Math.round(s.m.standing)})`)),
    h('div.kv',
      h('span.k', 'Age'), h('span', s.age),
      h('span.k', 'Difficulty'), h('span', difficultyOf(game).label),
      h('span.k', 'Style'), h('span', game.content.styles[s.style]?.name || s.style),
      h('span.k', 'Mood'), h('span', { class: s.m.mood > 0 ? 'up' : s.m.mood < 0 ? 'down' : '' }, game.content.moods[String(s.m.mood)]),
      h('span.k', 'Money'), h('span', { class: s.m.money < 0 ? 'down' : '' }, fmtMoney(s.m.money)),
      s.m.debt > 0 ? [h('span.k', 'Debt'), h('span.down', fmtMoney(s.m.debt))] : null,
      h('span.k', 'Renown'), h('span', Math.round(s.m.renown).toLocaleString())),
    h('hr.sep'),
    meterRow('Energy', s.m.energy, 100, s.m.energy < 35 ? 'danger' : ''),
    meterRow('Stress', s.m.stress, 100, s.m.stress >= 60 ? 'danger' : ''),
    stressTierOf(game) !== 'steady' ? h('div.tier-line', h('span.tag.bad', stressTierOf(game).toUpperCase()), h('span.dim', ` ${TIER_NOTE[stressTierOf(game)]}`)) : null,
  ]);

  const cond = [];
  for (const [k, def] of Object.entries(game.path.meters || {})) {
    if (def.display === 'hidden') continue;
    if (def.show && !evalCond(def.show, game.ctx())) continue;
    if (def.display === 'band') { cond.push(bandRow(def, s.m[k] ?? 0)); continue; }
    // A plain number (König's House Treasury): `unit` before it, `k` for thousands.
    if (def.display === 'value') { const v = Math.round(s.m[k] ?? 0); cond.push(h('div.meter-row', { title: def.desc || null }, h('span.dim', def.label), h('span', { class: def.danger && v < 0 ? 'down' : '' }, `${def.unit || ''}${def.k ? `${v.toLocaleString()}k` : v.toLocaleString()}`))); continue; }
    cond.push(meterRow(def.label, s.m[k] ?? 0, def.max ?? 100, def.danger && (s.m[k] ?? 0) >= 60 ? 'danger' : (k === qteConfig(game).meter && qteConfig(game).goodAt != null && s.m[k] >= qteConfig(game).goodAt ? 'good' : ''), def.desc));
  }
  // path.hideVices: a habit only shows once she's tried it (flag `tried_<meter>`, set by the path).
  const vices = Object.entries(game.content.coreMeters).filter(([k, d]) => d.vice && (!game.path.hideVices || s.flags[`tried_${k}`])).map(([k, d]) => {
    const v = s.m[k] || 0;
    return h('span', { class: `tag${v >= 50 ? ' bad' : v >= 25 ? ' hi' : ''}`, title: `${d.label} habit, shown as a level. The higher it is, the more cravings.` }, `${d.label}: ${viceLevel(d, v)}`);
  });
  const traits = s.traits.map((t) => {
    const T = game.content.traits[t];
    return h('span.tag.hi', { title: T?.desc || '' }, T?.name || t);
  });
  // path.statusLines(game) → [[label, text, cls?]]: short lines under the meters (König: the committee).
  const pathLines = (game.path.statusLines?.(game) || []).map(([k, v, cls]) => h('div.meter-row', h('span.dim', k), h('span', { class: cls || null }, v)));
  const condition = win('CONDITION', [
    ...cond,
    ...pathLines,
    h('div', { style: { marginTop: '8px' } }, vices),
    traits.length ? h('div', traits) : null,
    s.injury ? h('div', h('span.tag.bad', `INJURED · ${s.injury.name} · ${s.injury.turns} turn${s.injury.turns === 1 ? '' : 's'}`)) : null,
    s.hangover > 0 ? h('div', h('span.tag.bad', 'HUNGOVER')) : null,
    withdrawalStage(s) > 0 ? h('div', h('span.tag.bad', `WITHDRAWAL · ${['', 'shaky', 'sick', 'climbing out'][withdrawalStage(s)]}`)) : null,
    Object.keys(s.owned || {}).length ? h('div', Object.keys(s.owned).map((id) => h('span.tag', game.content.items?.[id]?.name || id))) : null,
  ]);

  const goal = goalWindow(game);
  const objectives = objectivesWindow(game);
  // A disc's advanced components (engine/components.js): their windows and buttons.
  const cui = game.ui;
  const rerender = () => renderHub(io, hubModel(game), resolve);
  const compWin = (w) => { let body; try { body = w.render ? w.render(game) : ''; } catch (e) { body = `(${e.message})`; } return win(w.title || 'DISC', typeof body === 'string' ? h('div', { style: { whiteSpace: 'pre-wrap' } }, body) : body); };
  const extraStatus = (cui?.statusWindows || []).map(compWin);
  const extraStats = (cui?.statPanels || []).map(compWin);
  // path.panels: [{ id, label, desc, when, title, render(game) → text | { blocks } }]: buttons that open
  // a window (König: COMMITTEE, the war map). Free: they don't spend the turn. See panelBody below.
  const panels = (game.path.panels || []).filter((p) => !p.when || evalCond(p.when, game.ctx()));
  const pathButtons = panels.length ? win(game.path.panelsTitle || 'HOUSE', h('div.actions-grid', panels.map((p) => h('button.btn', { type: 'button', title: p.desc || null, onclick: () => modal((close) => win(typeof p.title === 'function' ? p.title(game) : p.title || p.label.toUpperCase(), [
    panelBody(p.render(game), { game, close, rerender }),
    // A panel's own buttons (p.actions(game) → [{ label, run(game) → message, inline? }]; König: FUND).
    // inline: the panel shows it in a { list } row itself (the bots still press it from here).
    h('div.actions', ...(p.actions?.(game) || []).filter((a) => !a.inline).map((a) => btn(a.label, () => { const msg = a.run(game); if (msg) toast(msg); close(); rerender(); })), btn('Close', () => close())),
  ], { cls: 'wide' })) }, h('span.al', p.label), h('span.ad', p.desc || ''))))) : null;
  const discButtons = cui?.hubButtons?.length ? win('DISC', h('div.actions-grid', cui.hubButtons.map((b) => h('button.btn', { type: 'button', title: b.desc || null, onclick: async () => { await b.run({}); rerender(); } }, h('span.al', b.label || 'Button'), h('span.ad', b.desc || ''))))) : null;
  const morning = morningWindow(game);

  // ── column 2 ──
  // Dynamic difficulty has no ceilings: just the stat.
  const roofless = noRoofs(game);
  const statsWin = win('STATS', [
    h('div.statgrid', game.content.stats.map((st) => {
      const v = Math.round(s.stats[st.id]);
      const roof = Math.round(s.roofs[st.id]);
      return [
        h('span.n', { title: st.desc }, st.short),
        h('span.g', grade(game.content, v)),
        roofless ? bar(v / 999, { cls: 'statbar', title: `${st.name}: ${v}` }) : bar(v / 999, { mark: roof / 999, cls: 'statbar', title: `${st.name}: ${v} / ceiling ${roof}` }),
        roofless ? h('span.v', v) : h('span.v', v, h('small', `/${roof}`)),
      ];
    })),
    h('div.apts', game.content.aptKeys.map((k) => h('span', k.toUpperCase(), h('b', s.apt[k])))),
  ], roofless ? {} : { sub: 'ceiling ▏' });

  const panelBox = h('div.panel');
  const buttons = [];
  const sameTurn = (a) => ['train', 'social', 'outing', 'race', 'bet', 'entries', 'shop'].includes(a.id);
  const list = [...model.actions];
  if (model.betAvailable || model.currentBet) list.splice(list.findIndex((a) => a.id === 'race') + 1, 0, { id: 'bet', label: model.currentBet ? 'Ticket' : 'Bet', desc: model.currentBet ? 'Your ticket on this turn’s card.' : 'Free action. Doesn’t use up your turn.' });
  if (s.time.phase !== 'pre') {
    const entered = s.career.entries.length;
    list.push({ id: 'entries', label: 'Entries', desc: entered ? `${entered} entered · free action` : 'Enter G1s and G2s ahead of time. Free action.' });
    list.push({ id: 'shop', label: 'Money', desc: s.m.debt > 0 ? `Shop, home, debt (${fmtMoney(s.m.debt)}). Free.` : 'Shop, gifts, send money home. Free action.' });
  }
  for (const a of list) {
    const b = h('button.btn', {
      type: 'button', disabled: a.locked || null, title: a.locked ? a.reason : a.desc,
      class: ui.sel === a.id ? 'sel' : null,
      onclick: async () => {
        if (sameTurn(a)) { ui.sel = a.id; buttons.forEach((x) => x.classList.toggle('sel', x === b)); renderPanel(); return; }
        if (a.id === 'retire') { if (await confirmBox('RETIRE', 'Retire now? This ends the game and plays your ending.', 'Retire')) choose({ action: 'retire' }); return; }
        if (a.id === 'clinic' && a.cost && s.m.money < a.cost && !s.injury) { if (!(await confirmBox('CLINIC', `It costs ${fmtMoney(a.cost)} and you have ${fmtMoney(s.m.money)}. Go anyway and run up debt?`, 'Go'))) return; }
        choose({ action: a.id });
      },
    }, h('span.al', a.label), h('span.ad', a.locked ? a.reason : (a.id === 'clinic' && a.cost ? `${a.desc} ${fmtMoney(a.cost)}.` : a.desc)));
    if (!a.locked) lit(game, { action: a.id, open: true }, b, io);
    buttons.push(b);
  }

  const renderPanel = () => {
    clear(panelBox);
    const a = ['bet', 'entries', 'shop'].includes(ui.sel) ? { id: ui.sel } : act(ui.sel);
    if (!a) { panelBox.append(h('p.dim', { style: { margin: '4px 2px 0' } }, hint(game))); return; }
    if (a.id === 'train') panelBox.append(trainPanel(game, a, choose));
    if (a.id === 'social') panelBox.append(socialPanel(game, a, choose));
    if (a.id === 'outing') panelBox.append(outingPanel(game, a, choose));
    if (a.id === 'camp') panelBox.append(campPanel(game, a, choose));
    if (a.id === 'race') panelBox.append(racePanel(game, a, choose));
    if (a.id === 'bet') panelBox.append(betPanel(game, model, ui, choose, renderPanel));
    if (a.id === 'entries') panelBox.append(entriesPanel(game, model, choose));
    if (a.id === 'shop') panelBox.append(shopPanel(game, model, choose));
  };
  renderPanel();

  const actions = win('ACTIONS', [h('div.actions-grid', buttons), panelBox], { sub: turnDate(s.time.turn).label + ' ' + s.time.year });

  // ── column 3 ──
  const calendar = calendarWindow(game);
  const makeRanking = () => { const el = rankingWindow(game, ui, () => el.replaceWith(makeRanking())); return el; };
  const ranking = makeRanking();
  const bonds = bondsWindow(game);
  const log = logWindow(io, ui);

  stage.append(h('div.hub',
    h('div.col.c1', status, morning, condition, goal, objectives, ...extraStatus),
    h('div.col.c2', statsWin, ...extraStats, actions, pathButtons, discButtons),
    h('div.col.c3', peekStack(game), calendar, ranking, bonds, log)));
  leak.hub(io);
  haunt.hub(io);
}

const TIER_NOTE = {
  frayed: 'Charisma checks are harder. Kind replies cost stress.',
  strained: 'Rest helps less. Training is weaker and fails more. Charisma checks are much harder.',
  breaking: 'Willpower check to enter the gate. Rest helps less. Training is much weaker.',
};

// A meter shown as a bar plus the word for where it sits (path meter display: 'band').
export function bandOf(def, v) {
  let name = '';
  for (const [min, n] of def.bands || []) if (v >= min) name = n;
  return name;
}
function bandRow(def, v) {
  const max = def.max ?? 100;
  const low = (def.bands?.[2]?.[0] ?? 25);
  return h('div.meter-row.wide', { title: def.desc || '' },
    h('span.dim', def.label), bar(v / max, { cls: v < low ? 'danger' : '' }), h('span.v', `${bandOf(def, v)} ${Math.round(v)}`));
}

// Standing's tooltip: what it does and what moves it.
function STANDING_DESC(game) {
  const w = game.content.config.eligibility?.standingWeight ?? 10;
  return `Standing: your name in racing. Each point counts as ${w} renown for race entry. Raised by wins, graded places, clean months, hailing and sending money home. Lowered by fights, scandals, scratches and pulling out of races.`;
}

function meterRow(label, v, max, cls = '', title = null) {
  return h('div.meter-row', { title },
    h('span.dim', label), bar(v / max, { cls }), h('span.v', Math.round(v)));
}

function hint(game) {
  const s = game.state;
  if (s.injury) return 'You’re hurt. Rest or see the clinic.';
  if (s.m.energy < 35) return 'Your energy is low. Training could fail or get you hurt.';
  if (s.m.stress >= 60) return 'Your stress is high. Training suffers, and rest helps less.';
  return 'Choose how to spend this half-month.';
}

// A disc's career objectives (path.objectives): done ones ticked, hidden ones shown once done.
function objectivesWindow(game) {
  const list = (game.path.objectives || []).filter((o) => !o.hidden || game.state.flags[`objective.${o.id}`]);
  if (!list.length) return null;
  return win('OBJECTIVES', h('ul.goal', list.map((o) => {
    const done = !!game.state.flags[`objective.${o.id}`];
    const failed = !done && !!game.state.flags[`objective.${o.id}.failed`];
    return h('li', { title: o.desc || '' }, h(`span.${done ? 'up' : failed ? 'down' : 'dim'}`, done ? '[✓] ' : failed ? '[✗] ' : '[ ] '), o.label,
      o.dueLabel && !done && !failed ? h('span.dim', ` · by ${o.dueLabel}`) : null);
  })));
}

function goalWindow(game) {
  const s = game.state;
  // path.goal(game) → { title, sub, items: [{ label, ok, failed, note }], foot }: the path's own goal
  // window (König: the houses' races this year and the committee's line). null falls through.
  const pg = game.path.goal?.(game);
  if (pg) return win(pg.title, [
    pg.sub ? h('div.dim', pg.sub) : null,
    h('ul.goal', pg.items.map((it) => h('li', h(`span.${it.ok ? 'up' : it.failed ? 'down' : 'dim'}`, it.ok ? '[✓] ' : it.failed ? '[✗] ' : '[ ] '), it.label, it.note ? h('span.dim', ` · ${it.note}`) : null))),
    pg.foot ? h('div.dim', { style: { fontSize: '12px', marginTop: '6px' } }, pg.foot) : null,
  ]);
  if (s.time.phase === 'program') {
    const rev = programReview(game);
    return win(rev.items.length > 1 ? 'PROGRAM GOALS' : 'PROGRAM GOAL', [
      h('div.dim', `Year ${s.time.programYear} of ${game.content.config.programYears} · reviewed Late December`),
      h('ul.goal', rev.items.map((it) => h('li', h(`span.${it.ok ? 'up' : 'dim'}`, it.ok ? '[✓] ' : '[ ] '), it.label,
        it.dueLabel && !it.locked ? h('span.dim', ` · by ${it.dueLabel}`) : null))),
      h('div.dim', { style: { fontSize: '12px', marginTop: '6px' } }, `This year: ${rev.summary.starts} starts · ${rev.summary.wins} wins · ${rev.summary.gradedWins} graded`),
    ]);
  }
  const tiers = game.content.config.tiers;
  const cur = tiers[s.career.tier];
  const next = tiers[s.career.tier + 1];
  if (s.time.phase === 'post') return summitGoal(game, cur, next);
  return win('THE CLIMB', [
    h('div.kv',
      h('span.k', 'Circuit'), h('span', cur.name),
      h('span.k', 'Rank'), h('span', `#${s.career.rank[cur.id] ?? '—'}`),
      h('span.k', 'Points'), h('span', s.career.points ?? 0),
      h('span.k', 'World'), h('span', `#${s.career.rank.world ?? '—'} (peak #${s.career.peak.world ?? '—'})`)),
    h('div.dim', { style: { fontSize: '12px', marginTop: '6px' } }, next ? `Top ${game.content.config.unlockRank} in ${cur.name} opens the ${next.name} rankings.` : (s.flags.worldNo1 ? 'World No.1. Stay there.' : 'Become World No.1.')),
  ]);
}

// ── panels ──
function trainPanel(game, a, choose) {
  const s = game.state;
  const sensitive = afflicted(game);
  return h('div', h('div.head', h('span.t', 'TRAIN'), h('span.dim', `Fail risk ${Math.round(a.options[0].fail * 100)}%`)),
    h('div.opt-list', a.options.map((o) => {
      const [lo, hi] = o.gains[o.stat];
      const sec = Object.entries(o.gains).filter(([k]) => k !== o.stat).map(([k, [v]]) => `+${v} ${k.slice(0, 3).toUpperCase()}`).join(' ');
      const noise = FACILITIES[o.stat].noise;
      const bits = [`−${o.energy} energy`];
      if (sec) bits.unshift(sec);
      if (o.cost) bits.push(`${fmtMoney(o.cost)} coaching`);
      if (o.rough) bits.push('no coach, rough gains');
      if (sensitive && noise) bits.push(`noise ${'▮'.repeat(Math.ceil(noise))}`);
      if (o.partnerBonus) bits.unshift(`friends +${Math.round(o.partnerBonus * 100)}%`);
      return lit(game, { action: 'train', stat: o.stat }, h(`button.btn.opt${o.friendship ? '.friend-train' : ''}`, { type: 'button', onclick: () => choose({ action: 'train', stat: o.stat }),
        style: o.friendship ? { borderColor: game.content.cast[o.levels.find((l) => l.friendship).id]?.color } : null },
        h('span.o1', h('b', o.name.toUpperCase()), h('span.dim', ` · ${o.facility}`),
          (o.levels || []).length ? h('span', ' · with ', o.levels.map((l, i) => h('span', (i ? ', ' : ''),
            h('span', { style: { color: game.content.cast[l.id]?.color } }, game.content.cast[l.id]?.short),
            h('span.flv', ` Lv${l.lv}`)))) : null,
          o.friendship ? h('span.ftag', ' ♦ FRIENDSHIP TRAINING') : null),
        h('span.oR.hi', `+${lo}–${hi}`),
        h('span.o2', bits.join(' · '))));
    })));
}

function socialPanel(game, a, choose) {
  let gift = '';
  const giftSel = a.gifts?.length
    ? h('select.gift', { onchange: (e) => { gift = e.target.value; } }, h('option', { value: '' }, 'Bring nothing'), a.gifts.map((g) => h('option', { value: g.id }, `Bring: ${g.name}${g.n > 1 ? ` (${g.n})` : ''}`)))
    : h('span.dim', 'Charisma helps the bond · stress drops only at bond 35+');
  return h('div', h('div.head', h('span.t', 'SOCIALIZE'), giftSel),
    h('div.opt-list', a.options.map((o) => lit(game, { action: 'social', target: o.id }, h('button.btn.opt', { type: 'button', disabled: o.locked || null, onclick: () => choose({ action: 'social', target: o.id, gift: gift || undefined }) },
      h('span.o1', { style: { color: o.locked ? null : o.color } }, o.name, o.rstage ? h('span.up', ` ♥ ${stageName(game, o.rstage)}`) : null),
      h('span.oR', game.content.cast[o.id]?.bondWords ? null : h('span', { title: friendLevel(game, o.bond).name }, `Lv${friendLevel(game, o.bond).lv} ♦${Math.round(o.bond)}`), o.rivalry >= 10 ? h('span.down', ` ⚔${Math.round(o.rivalry)}`) : null),
      h('span.o2', o.locked ? o.reason : [o.call ? h('span.tag', 'BY PHONE') : null, refuseTag(o.refuse), clipWords(game.content.cast[o.id]?.bio || '', 110)]))))));
}

// Shorten to `n` characters at a word boundary.
function clipWords(t, n) {
  if (t.length <= n) return t;
  const cut = t.slice(0, n + 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), n * 0.6)).replace(/[\s,.;:]+$/, '')}…`;
}

function outingPanel(game, a, choose) {
  const s = game.state;
  return h('div', h('div.head', h('span.t', 'GO OUT')),
    h('div.opt-list', a.options.map((o) => lit(game, { action: 'outing', dest: o.id }, h('button.btn.opt', { type: 'button', onclick: () => choose({ action: 'outing', dest: o.id }) },
      h('span.o1', o.label), h('span.oR', o.id === 'night' && (s.m.alcohol >= 25 || s.m.gambling >= 25) ? h('span.down', 'temptation') : ''),
      h('span.o2', o.desc))))));
}

function campPanel(game, a, choose) {
  const T = game.content.config;
  return h('div', h('div.head', h('span.t', 'SUMMER CAMP'), h('span.dim', `Ceilings +${T.campRoofs} in two stats`)),
    h('div.opt-list', a.options.map((o) => h('button.btn.opt', { type: 'button', disabled: !o.afford || null, onclick: () => choose({ action: 'camp', camp: o.id }) },
      h('span.o1', o.name), h('span.oR', fmtMoney(o.cost)),
      h('span.o2', `${o.desc} · ${o.stats.map((k) => k.slice(0, 3).toUpperCase()).join(' + ')}`)))));
}

function racePanel(game, a, choose) {
  const s = game.state;
  const opts = a.options.slice().sort((x, y) => (GRADE_ORDER[x.race.grade] ?? 9) - (GRADE_ORDER[y.race.grade] ?? 9));
  if (!opts.length) return h('p.dim', 'No races for you this turn.');
  return h('div', h('div.head', h('span.t', 'RACE'), h('span.dim', `${opts.filter((o) => o.elig.ok).length} open to you`)),
    s.m.stress >= 80 ? h('p.down', { style: { margin: '0 0 6px', fontSize: '12px' } }, 'At this much stress, you might not make it into the gate.') : null,
    h('div.opt-list', opts.map(({ race: r, elig }) => {
      let castIn = [];
      if (elig.ok) {
        try { castIn = fieldFor(game, r).filter((id) => s.world.npcs[id]?.cast && s.bonds[id]?.met).map((id) => game.content.cast[id]); } catch { castIn = []; }
      }
      const apt = `${r.surface === 'dirt' ? 'Dirt' : 'Turf'} ${s.apt[r.surface]} · ${game.content.distNames[r.distCat]} ${s.apt[r.distCat]}`;
      const entered = s.career.entries.some((e) => e.raceId === r.id && e.year === s.time.year);
      if (!elig.ok && elig.late) {
        const afford = s.m.money >= (elig.fee || 0) + (elig.cost || 0);
        return h('button.btn.opt', { type: 'button', disabled: !afford || null, onclick: async () => { if (await confirmBox('LATE ENTRY', `You missed the entry deadline for the ${r.name}. A supplementary entry costs ${fmtMoney(elig.fee)}.`, 'Pay and run')) choose({ action: 'race', race: r, late: true }); } },
          h('span.o1', h('span', { class: `tag ${r.grade === 'G1' ? 'hi' : ''}` }, r.grade.toUpperCase()), ' ', r.name, r.marquee ? h('span.hi', ' ★') : null),
          h('span.oR.dim', `${r.course || r.country || ''} · ${r.distance}m`),
          h('span.o2', afford ? `Not entered · late entry ${fmtMoney(elig.fee)}` : `Not entered · late entry ${fmtMoney(elig.fee)} (you can’t afford it)`));
      }
      return h('button.btn.opt', { type: 'button', disabled: !elig.ok || null, onclick: () => choose({ action: 'race', race: r }) },
        h('span.o1', h('span', { class: `tag ${r.grade === 'G1' ? 'hi' : ''}` }, r.grade === 'allowance' ? '1-WIN' : r.grade.toUpperCase()), ' ', r.name, r.marquee ? h('span.hi', ' ★') : null, entered ? h('span.up', ' · ENTERED') : null),
        h('span.oR.dim', `${r.course || r.country || ''} · ${r.distance}m`),
        h('span.o2', elig.ok
          ? [apt, elig.cost ? ` · travel ${fmtMoney(elig.cost)}` : '', castIn.length ? ' · in the field: ' : '', castIn.map((c, i) => h('span', { style: { color: c.color } }, (i ? ', ' : '') + c.short))]
          : `✗ ${elig.reason}`));
    })));
}

function betPanel(game, model, ui, choose, rerender) {
  const s = game.state;
  if (model.currentBet) {
    const b = model.currentBet;
    return h('div', h('div.head', h('span.t', 'TICKET')), h('p', `${fmtMoney(b.stake)} on ${b.runnerName} to win the ${b.raceName} at ${b.odds}×. Settles at the end of the turn.`));
  }
  const races = model.betRaces;
  ui.betRace ||= races[0]?.id;
  const board = ui.betRace ? betBoard(game, ui.betRace) : null;
  let runner = board?.runners[0]?.id;
  const stake = h('input', { type: 'number', min: 1000, step: 1000, value: Math.max(1000, Math.min(10000, Math.floor(Math.max(0, s.m.money) / 1000) * 1000)) });
  const sel = h('select', { onchange: (e) => { ui.betRace = e.target.value; rerender(); } },
    races.map((r) => h('option', { value: r.id, selected: r.id === ui.betRace || null }, `[${r.grade}] ${r.name}`)));
  const runnersBox = h('div.opt-list', { style: { maxHeight: '230px', overflow: 'auto' } });
  const runnerBtns = [];
  for (const r of board?.runners || []) {
    const b = h('button.btn.opt', { type: 'button', class: r.id === runner ? 'on' : null, onclick: () => { runner = r.id; runnerBtns.forEach((x) => x.classList.toggle('on', x === b)); } },
      h('span.o1', { style: { color: r.cast ? r.color : null } }, r.name), h('span.oR', `${r.odds}×`));
    runnerBtns.push(b);
    runnersBox.append(b);
  }
  return h('div', h('div.head', h('span.t', 'BET'), h('span.dim', 'Win bets only. Doesn’t use up your turn.')),
    h('div.betbox', sel, runnersBox,
      h('div.row', h('span.dim', 'Stake ¥'), h('span.grow', stake),
        btn('Place bet', () => {
          const amt = Math.floor(Number(stake.value) || 0);
          if (amt < 1000) return;
          choose({ action: 'bet', raceId: ui.betRace, runnerId: runner, stake: amt });
        }, { cls: 'on' })),
      s.m.money < 1000 ? h('div.down', 'You’re broke. What you can’t cover goes on your debt.') : null,
      s.m.gambling >= 25 ? h('div.dim', { style: { fontSize: '12px' } }, 'Every bet raises Gambling. Cravings can hit at this level.') : null));
}

// ── column 3 ──
function calendarWindow(game) {
  const s = game.state;
  const rows = [];
  for (let i = 0; i < 6; i++) {
    const t = s.time.turn + i;
    if (t > 23) break;
    const races = game.content.calendar.byTurn[t].filter((r) => (s.time.phase === 'post' || !r.intl));
    const g1 = races.filter((r) => r.grade === 'G1');
    const rest = races.length - g1.length;
    rows.push(h(`div.cal-row${i === 0 ? '.now' : ''}`,
      h('span.d', turnDate(t).short),
      h('span', g1.length ? g1.map((r, j) => h('span', { class: r.marquee ? 'hi' : null }, (j ? ' · ' : '') + r.name + (r.intl ? ` (${r.country || CIRCUITS[r.circuit] || r.circuit})` : ''))) : h('span.faint', '—'), rest ? h('span.dim', `  +${rest}`) : null)));
  }
  return win('CALENDAR', rows, { sub: 'G1s · +other graded' });
}

function rankingWindow(game, ui, rerender) {
  const s = game.state;
  const tiers = game.content.config.tiers;
  const maxTier = s.career.tier;
  if (!ui.rankTab || tiers.findIndex((t) => t.id === ui.rankTab) > maxTier) ui.rankTab = tiers[maxTier].id;
  const rows = standings(game, ui.rankTab);
  const me = rows.find((r) => r.player);
  const top = rows.slice(0, 8);
  const out = top.map((r) => rankRow(r, game));
  if (me && me.rank > 8) { out.push(h('div.rank-row.gap', '· · ·')); out.push(rankRow(me, game)); }
  const tabs = h('div.tabs', tiers.map((t, i) => btn(t.name, () => { ui.rankTab = t.id; rerender?.(); }, { cls: `small${t.id === ui.rankTab ? ' on' : ''}`, disabled: i > maxTier, title: i > maxTier ? `Top ${game.content.config.unlockRank} in ${tiers[i - 1].name} to unlock` : null })));
  return win('RANKING', [tabs, out, h('div.dim', { style: { fontSize: '11px', marginTop: '6px' } }, 'Rolling points over the last 24 turns.')]);
}

// After the Program the goal is one thing: World No.1. Shows the gap to the next name up and the
// five who stand in the way (the stars in cast.js), with how often you've beaten each.
function summitGoal(game, cur, next) {
  const s = game.state;
  const rows = standings(game, 'world');
  const me = rows.find((r) => r.player);
  const above = me && me.rank > 1 ? rows[me.rank - 2] : null;
  const five = rows.filter((r) => r.star).sort((a, b) => a.star - b.star);
  const W = game.content.config.world;
  return win('GOAL · WORLD No.1', [
    h('div.summit-now',
      h('span.pixel.big', `#${me?.rank ?? '—'}`),
      h('span.dim', above ? ` ${above.pts - me.pts + 1} pts to pass ${above.name}` : ' Nobody above you.')),
    h('div.five', five.map((r) => {
      const c = game.content.cast[r.id];
      const beat = s.flags[`scalp_${r.id}`] || 0;
      return h(`div.rank-row${r.rank < (me?.rank ?? 9999) ? '' : '.passed'}`,
        h('span.p', `#${r.rank}`),
        h('span', { style: { color: c?.color } }, c?.short || r.name),
        h('span.dim', beat ? ` beaten ×${beat}` : (W ? ` +${W.scalp[r.star]} if you beat her` : '')),
        h('span.p', r.pts));
    })),
    h('div.dim', { style: { fontSize: '12px', marginTop: '6px' } },
      `Finish ahead of any of the five for bonus points. ${next ? `Top ${game.content.config.unlockRank} in ${cur.name} opens the ${next.name} board.` : ''} No.1 ends the game.`),
  ]);
}

function rankRow(r, game) {
  const c = r.cast ? game.content.cast[r.id] : null;
  return h(`div.rank-row${r.player ? '.me' : ''}`, h('span.p', r.rank), h('span', { style: { color: !r.player && c ? c.color : null } }, r.name, r.circuit && r.circuit !== (game.content.config.home?.circuit || 'JP') ? h('span.dim', ` ${r.circuit}`) : null), h('span.p', r.pts));
}

function bondsWindow(game) {
  const s = game.state;
  const rows = Object.entries(s.bonds)
    .filter(([id, b]) => b.met && id !== s.speaker && game.content.cast[id] && !game.content.cast[id].noSocial && !game.content.cast[id].bondWords)
    .sort((a, b) => b[1].bond - a[1].bond)
    .map(([id, b]) => {
      const c = game.content.cast[id];
      return h('div.bond-row', { title: c.bio || '' },
        h('span', { style: { color: c.color } }, c.name, h('span.dim', { title: `${friendLevel(game, b.bond).name} · training beside her +${Math.round(friendLevel(game, b.bond).train * 100)}%` }, ` Lv${friendLevel(game, b.bond).lv}`), b.rstage ? h('span.up', { title: stageName(game, b.rstage) }, ` ♥${b.rstage >= 3 ? '' : '?'}`) : null, b.rstage ? h('div.stage.dim', stageName(game, b.rstage)) : null),
        h('span.bars', bar(b.bond / 100, { cls: 'thin', title: `Bond ${Math.round(b.bond)}` }), b.rivalry > 0 ? bar(b.rivalry / 100, { cls: 'thin danger', title: `Rivalry ${Math.round(b.rivalry)}` }) : null));
    });
  return win('BONDS', rows.length ? rows : h('span.dim', 'No one yet.'), { sub: '♦ bond  ⚔ rivalry' });
}

function logWindow(io, ui) {
  const s = io.game.state;
  const refs = new Set((s.backlog || []).map((r) => r.ref));
  const box = h('div.log');
  const fill = () => {
    clear(box);
    if (ui.logTab === 'news') {
      for (const n of s.world.news.slice(0, 20)) box.append(n.drift ? h('div.dim', h('span.d', `${turnDate(n.turn).short} ${n.year}`), n.text) : h('div', h('span.d', `${turnDate(n.turn).short} ${n.year}`), `${n.race}: `, h('span', { class: n.winnerId === 'player' ? 'hi' : n.cast ? 'hi' : null }, n.winner), n.second ? h('span.dim', ` over ${n.second}`) : null));
      if (!s.world.news.length) box.append(h('div.dim', 'No G1s run yet.'));
    } else {
      for (const l of s.log.slice(-24).reverse()) {
        box.append(l.ref != null && refs.has(l.ref)
          ? h('div.logrow.open', { title: 'Reread this scene', onclick: () => io.showLog(l.ref) }, h('span.d', l.date), l.text, h('span.go', ' ›'))
          : h('div', h('span.d', l.date), l.text));
      }
      if (!s.log.length) box.append(h('div.dim', 'Nothing yet.'));
    }
  };
  const tabs = h('div.tabs',
    btn('LOG', () => { ui.logTab = 'log'; tabs.children[0].classList.add('on'); tabs.children[1].classList.remove('on'); fill(); }, { cls: `small${ui.logTab === 'log' ? ' on' : ''}` }),
    btn('G1 NEWS', () => { ui.logTab = 'news'; tabs.children[1].classList.add('on'); tabs.children[0].classList.remove('on'); fill(); }, { cls: `small${ui.logTab === 'news' ? ' on' : ''}` }));
  fill();
  return win('LOG', [tabs, box, h('div.dim', { style: { fontSize: '11px', marginTop: '6px' } }, btn('Full log', () => io.showLog(), { cls: 'small' }), ' Click an entry marked › to reread it.')]);
}
