// UI for the depth systems: the evening screen, keitai mail, the diary, the month-end recap,
// race entries, the shop/money panel, and peek windows.
import { h, clear, win, bar, btn, modal, confirmBox } from './dom.js';
import { fmtMoney, ordinal } from '../engine/util.js';
import { turnDate } from '../engine/calendar.js';
import { stageName } from '../engine/romance.js';
import { unreadMail } from '../engine/inbox.js';
import { stressTierOf } from '../engine/conditions.js';

const castOf = (game, id) => game.content.cast[id] || { name: id, short: id, color: null };

// ───────────────────────── evening ─────────────────────────
export function renderEvening(io, model, resolve) {
  const game = io.game;
  const s = game.state;
  const stage = io.stage;
  clear(stage);
  const done = (sel) => { clear(stage); resolve(sel); };
  const panel = h('div.panel');
  let open = null;
  const buttons = [];

  const head = h('div.eve-head',
    h('div.eve-title', 'EVENING'),
    h('div.eve-sub.dim', `${turnDate(s.time.turn).label} ${s.time.year}`),
    h('div.eve-meters',
      meter('Energy', s.m.energy, s.m.energy < 35 ? 'danger' : ''),
      meter('Stress', s.m.stress, s.m.stress >= 60 ? 'danger' : ''),
    ),
    model.withdrawal ? h('div.eve-warn.down', 'You’re in withdrawal.') : null,
  );

  const invites = model.invites.length
    ? win('ASKED FOR YOU', model.invites.map((iv) => h('div.invite',
      h('div.iv-text', h('b', { style: { color: iv.color } }, castOf(game, iv.from).short), '  ', iv.text),
      btn('Go', () => done({ action: 'invite', idx: iv.idx }), { cls: 'on small' }))),
    { sub: 'turning them down has a cost' })
    : null;

  const opts = model.options;
  const select = (o, b) => {
    open = o.id;
    buttons.forEach((x) => x.classList.toggle('sel', x === b));
    renderPanel(o);
  };
  for (const o of opts) {
    const b = h('button.btn', {
      type: 'button', disabled: o.locked || null, title: o.locked ? o.reason : o.desc,
      class: o.temptation ? 'tempt' : null,
      onclick: () => {
        if (o.id === 'sleep') return done({ action: 'sleep' });
        if (o.id === 'call') return done({ action: 'call' });
        if (o.id === 'trouble') return done({ action: 'trouble' });
        if (o.id.startsWith('path:')) return done({ action: o.id });
        select(o, b);
      },
    }, h('span.al', o.label), h('span.ad', o.locked ? o.reason : (o.cost ? `${o.desc} ${fmtMoney(o.cost)}.` : o.desc)));
    buttons.push(b);
  }

  const renderPanel = (o) => {
    clear(panel);
    if (o.id === 'visit') panel.append(visitPanel(game, o, done));
    if (o.id === 'date') panel.append(datePanel(game, o, done));
    if (o.id === 'drink') panel.append(drinkPanel(game, o, done));
    if (o.id === 'introduce') panel.append(introPanel(game, o, done));
  };
  panel.append(h('p.dim', model.invites.length ? 'Someone asked for you tonight. Doing anything else means saying no.' : 'One more thing before the day is over.'));

  stage.append(h('div.evening',
    head,
    invites,
    win('TONIGHT', [h('div.actions-grid', buttons), panel]),
  ));
  stage.scrollTop = 0;
}

function meter(label, v, cls) {
  return h('div.meter-row', h('span.dim', label), bar(v / 100, { cls }), h('span.v', Math.round(v)));
}

function visitPanel(game, o, done) {
  const s = game.state;
  let gift = '';
  const gifts = o.gifts || [];
  const giftSel = gifts.length
    ? h('select', { onchange: (e) => { gift = e.target.value; } }, h('option', { value: '' }, 'Bring nothing'), gifts.map((g) => h('option', { value: g.id }, `Bring: ${g.name}${g.n > 1 ? ` (${g.n})` : ''}`)))
    : null;
  return h('div',
    h('div.head', h('span.t', 'SEE SOMEONE'), giftSel ? h('span', giftSel) : h('span.dim', 'No gifts on hand (buy them under Money)')),
    h('div.opt-list', o.people.map((p) => {
      const row = h('div.opt-row',
        h('button.btn.opt', { type: 'button', disabled: p.locked || null, onclick: () => done({ action: 'visit', target: p.id, gift: gift || undefined }) },
          h('span.o1', { style: { color: p.locked ? null : p.color } }, p.name, p.rstage ? h('span.up', ` ♥ ${stageName(game, p.rstage)}`) : null),
          h('span.oR', castOf(game, p.id).bondWords ? '' : h('span', `♦${Math.round(p.bond)}`), p.rivalry >= 10 ? h('span.down', ` ⚔${Math.round(p.rivalry)}`) : null),
          h('span.o2', p.locked ? p.reason : [refuseTag(p.refuse), (castOf(game, p.id).bio || '').split('. ')[0] + '.'])),
        p.romanceable && !p.locked && p.rstage < 3
          ? btn(p.moveCooling ? 'Not yet' : 'Make a move', () => done({ action: 'visit', target: p.id, move: true }), { cls: 'small move', disabled: !p.canMove, title: p.moveCooling ? 'Locked for 6 turns after a failed move.' : p.rstage < 1 ? 'Needs at least ♥ Thorn in your side.' : 'Try for the next romance stage. If it’s too early, it fails and locks for 6 turns.' })
          : null);
      return row;
    })));
}

function datePanel(game, o, done) {
  let who = o.target;
  const pick = o.partners.length > 1
    ? h('select', { 'aria-label': 'Who to take out', onchange: (e) => { who = e.target.value; } }, o.partners.map((id) => h('option', { value: id }, game.name(id))))
    : game.name(who);
  return h('div',
    h('div.head', h('span.t', 'A DATE'), h('span.dim', 'with ', pick)),
    h('div.opt-list', o.places.map((p) => h('button.btn.opt', { type: 'button', disabled: !p.afford || null, onclick: () => done({ action: 'date', target: who, place: p.id }) },
      h('span.o1', p.name, p.loud ? h('span.down', ' · loud') : null),
      h('span.oR', p.price ? fmtMoney(p.price) : 'free'),
      h('span.o2', p.desc || '')))));
}

function drinkPanel(game, o, done) {
  const s = game.state;
  return h('div',
    h('div.head', h('span.t', 'DRINK'), h('span.dim', s.m.alcohol >= 60 ? 'Someone might notice.' : 'Someone might notice.')),
    h('div.opt-list', o.where.map((w) => h('button.btn.opt', { type: 'button', onclick: () => done({ action: 'drink', where: w.id }) },
      h('span.o1', w.label), h('span.oR', fmtMoney(w.cost)),
      h('span.o2', { room: 'Private, unless someone shares your room.', machine: 'Quick and cheap, but out in the open.', bar: 'Helps the most. Hardly anyone you know goes there.' }[w.id] || '')))));
}

function introPanel(game, o, done) {
  return h('div',
    h('div.head', h('span.t', 'INTRODUCE'), h('span.dim', 'Charisma check')),
    h('div.opt-list', o.pairs.map((p) => h('button.btn.opt', { type: 'button', onclick: () => done({ action: 'introduce', a: p.a, b: p.b }) },
      h('span.o1', h('span', { style: { color: castOf(game, p.a).color } }, castOf(game, p.a).short), ' & ', h('span', { style: { color: castOf(game, p.b).color } }, castOf(game, p.b).short)),
      h('span.oR', { class: p.rel > 20 ? 'up' : p.rel < -20 ? 'down' : 'dim' }, relLabel(p.rel))))));
}

export function relLabel(v) {
  if (v >= 60) return 'close';
  if (v >= 25) return 'friendly';
  if (v > -10) return 'neutral';
  if (v > -40) return 'prickly';
  return 'hostile';
}

// ───────────────────────── mail ─────────────────────────
export async function mailModal(game) {
  const s = game.state;
  const inbox = (s.inbox || []).slice().reverse();
  await modal((close) => {
    const body = inbox.length
      ? h('div.mail', groupMail(inbox).map((grp) => h('div.mail-grp',
        h('div.mail-from', h('span', { style: { color: castOf(game, grp.from).color } }, castOf(game, grp.from).name), h('span.dim', `  ${grp.date}`), grp.unread ? h('span.tag.hi', 'NEW') : null),
        grp.items.map((m) => h('div.mail-msg', m.text)))))
      : h('p.dim', 'No mail.');
    for (const m of s.inbox || []) m.read = true;
    return win('KEITAI', [h('p.dim', `${inbox.length} message${inbox.length === 1 ? '' : 's'} on your flip phone · the last 60 are kept`), body, h('div.actions', btn('Close', () => close(), { cls: 'on' }))], { cls: 'phone' });
  });
}

// Consecutive messages from the same sender on the same turn read as one burst.
function groupMail(list) {
  const out = [];
  for (const m of list.slice().reverse()) {
    const last = out[out.length - 1];
    if (last && last.from === m.from && last.abs === m.abs) { last.items.push(m); last.unread ||= !m.read; }
    else out.push({ from: m.from, date: m.date, abs: m.abs, items: [m], unread: !m.read });
  }
  return out.reverse();
}

// ───────────────────────── diary ─────────────────────────
export async function diaryModal(game) {
  const s = game.state;
  const entries = (s.diary || []).slice().reverse();
  await modal((close) => win('DIARY', [
    h('p.dim', entries.length ? 'In the back of the training notebook. Nobody else reads it.' : 'The pages are empty.'),
    h('div.diary', entries.map((e) => h(`div.dentry${e.tone ? '.' + e.tone : ''}`, h('div.dd', e.date), h('div.dt', e.text)))),
    h('div.actions', btn('Close', () => close(), { cls: 'on' })),
  ], { cls: 'diary-win' }));
}

// ───────────────────────── month-end recap ─────────────────────────
export function recapModal(game, m) {
  const sign = (v) => (v > 0 ? `+${v}` : `${v}`);
  const rows = [];
  if (m.races.length) rows.push(win('RACES', m.races.map((r) => h('div.kv2', h('span', h('span.tag', r.grade), ' ', r.name), h('span', { class: r.place === 1 ? 'up' : r.place > 5 ? 'down' : '' }, `${ordinal(r.place)} / ${r.field}`)))));
  if (m.stats.length) rows.push(win('TRAINING', h('div.recap-stats', m.stats.map((x) => h('span.tag', `${x.short} ${x.from}→${x.to} (${sign(x.to - x.from)})`)))));
  const mrows = m.meters.map((x) => h('div.kv2', h('span.dim', x.label), h('span', { class: (x.id === 'stress' || game.meterDef(x.id)?.danger) ? (x.to > x.from ? 'down' : 'up') : (x.to > x.from ? 'up' : 'down') }, `${x.from} → ${x.to}`)));
  const money = m.money;
  mrows.push(h('div.kv2', h('span.dim', 'Money'), h('span', { class: money.to >= money.from ? 'up' : 'down' }, `${money.fmt(money.from)} → ${money.fmt(money.to)}`)));
  if (money.debtFrom || money.debtTo) mrows.push(h('div.kv2', h('span.dim', 'Debt'), h('span', { class: money.debtTo > money.debtFrom ? 'down' : 'up' }, `${money.fmt(money.debtFrom)} → ${money.fmt(money.debtTo)}`)));
  rows.push(win('CONDITION', mrows));
  if (m.bonds.length) rows.push(win('PEOPLE', m.bonds.map((b) => h('div.kv2', h('span', { style: { color: b.color } }, b.name), h('span', b.dBond ? h('span', { class: b.dBond > 0 ? 'up' : 'down' }, `♦${sign(b.dBond)} `) : null, b.dRiv ? h('span.down', `⚔${sign(b.dRiv)} `) : null, b.stageUp ? h('span.up', '♥') : null)))));
  if (m.cast.length) rows.push(win('MEANWHILE', m.cast.map((t) => h('div.recap-line', t))));
  if (m.notes.length) rows.push(win('NOTES', m.notes.map((t) => h('div.recap-line.dim', t))));
  return modal((close) => h('div.recap',
    h('div.recap-title', 'MONTH END'),
    h('div.recap-sub.dim', m.month),
    h('div.recap-grid', rows),
    h('div.actions', btn('Next month', () => close(), { cls: 'on pixel' }))), { dismissable: true });
}

// ───────────────────────── hub panels ─────────────────────────
export function entriesPanel(game, model, choose) {
  const list = model.entries || [];
  if (!list.length) return h('p.dim', 'No G1s or G2s in the next six months.');
  return h('div',
    h('div.head', h('span.t', 'ENTRIES'), h('span.dim', 'G1 closes 2 months out, G2 1 month. Doesn’t use the turn.')),
    h('p.dim.small', 'Being entered raises stress in the last turns before the race, most on race day. Not running costs standing. After the deadline, entry costs a fee.'),
    h('div.opt-list', list.map((e) => {
      const r = e.race;
      const status = e.assigned ? h('span.up', `ENTERED BY ${e.assigned.toUpperCase()}`) : e.entered ? h('span.up', 'ENTERED') : !e.open ? h('span.dim', 'closed: late entry only') : e.block ? h('span.dim', e.block) : !e.elig.ok ? h('span.down', e.elig.reason) : null;
      const action = e.assigned ? null : e.entered
        ? btn('Withdraw', async () => { if (e.open || await confirmBox('WITHDRAW', `Entries have closed. Pulling out of the ${r.name} now will cost you standing.`, 'Withdraw')) choose({ action: 'free', op: 'withdraw', raceId: r.id, year: e.year }); }, { cls: 'small' })
        : btn('Enter', () => choose({ action: 'free', op: 'register', raceId: r.id, year: e.year }), { cls: 'small on', disabled: !e.open || !!e.block || !e.elig.ok });
      return h('div.entry-row',
        h('span.tag', { class: r.grade === 'G1' ? 'tag hi' : 'tag' }, r.grade),
        h('span.en', r.name, h('span.dim', ` · ${turnDate(e.turn).short}${e.year !== game.state.time.year ? ` ${e.year}` : ''} · ${e.turnsAway === 1 ? 'next turn' : `${e.turnsAway} turns`}`)),
        h('span.es', status),
        action);
    })));
}

export function shopPanel(game, model, choose) {
  const s = game.state;
  const shop = model.shop;
  const upgrades = shop.rows.filter((r) => r.kind === 'upgrade' || r.kind === 'service');
  const gifts = shop.rows.filter((r) => r.kind === 'gift');
  const itemBtn = (r) => h('button.btn.opt', { type: 'button', disabled: r.owned || !r.afford || null, onclick: () => choose({ action: 'free', op: 'buy', item: r.id }) },
    h('span.o1', r.name, r.owned ? h('span.up', ' · owned') : r.have ? h('span.dim', ` · have ${r.have}`) : null),
    h('span.oR', fmtMoney(r.price)),
    h('span.o2', r.desc || ''));
  const repayAmt = Math.max(0, Math.min(shop.debt, s.m.money));
  return h('div',
    h('div.head', h('span.t', 'MONEY'), h('span.dim', `${fmtMoney(s.m.money)} on hand${shop.debt ? ` · debt ${fmtMoney(shop.debt)}` : ''}`)),
    shop.debt ? h('div.row', { style: { margin: '0 0 8px' } }, h('span.down.grow', `You owe ${fmtMoney(shop.debt)}. 5% interest a month.`), btn(`Pay ${fmtMoney(repayAmt)}`, () => choose({ action: 'free', op: 'repay', amount: repayAmt }), { cls: 'small', disabled: repayAmt <= 0 })) : null,
    upgrades.length ? h('div.subhead.dim', 'FOR YOU') : null,
    h('div.opt-list', upgrades.map(itemBtn)),
    gifts.length ? h('div.subhead.dim', 'GIFTS (give them in Socialize or the evening)') : null,
    h('div.opt-list', gifts.map(itemBtn)),
    shop.home.length ? h('div.subhead.dim', `SEND MONEY TO ${String(shop.sendHomeTo || 'home').toUpperCase()}`) : null,
    shop.home.length ? h('div.row.wrap', shop.home.map((o, i) => btn(fmtMoney(o.amount), () => choose({ action: 'free', op: 'sendHome', idx: i }), { cls: 'small', disabled: !o.afford }))) : null,
    shop.inv.length ? h('div.dim', { style: { marginTop: '8px', fontSize: '12px' } }, `On hand: ${shop.inv.map((x) => `${x.name}${x.n > 1 ? ` ×${x.n}` : ''}`).join(', ')}`) : null);
}

// ───────────────────────── this morning / peeks ─────────────────────────
export function morningWindow(game) {
  const s = game.state;
  const notes = s.turnNotes || [];
  const warns = s.goalWarns || [];
  const m = s.morning;
  if (!m && !notes.length && !warns.length) return null;
  const tier = stressTierOf(game);
  return win('THIS MORNING', [
    m ? h('div', h('span', { class: `tag ${['hungover', 'shaking', 'badsleep', 'stairs'].includes(m.id) ? 'bad' : m.id === 'rested' ? 'good' : ''}` }, (m.label || 'Morning').toUpperCase()), tier !== 'steady' ? h('span.tag.bad', tier.toUpperCase()) : null) : null,
    m?.text ? h('p.morning-text', m.text) : null,
    notes.length || warns.length ? h('div.notes', warns.map((n) => h('div.note.down', n)), notes.map((n) => h('div.note', n))) : null,
  ], { cls: 'morning' });
}

export function peekStack(game) {
  const s = game.state;
  const peeks = (s.peeks || []).filter((p) => s.absTurn - p.abs <= 1);
  if (!peeks.length) return null;
  return h('div.peeks', peeks.map((p) => h('div.peek', h('span.pk-dot', '●'), p.text)));
}

export function mailButtonLabel(game) {
  const n = unreadMail(game.state);
  return n ? `MAIL (${n})` : 'MAIL';
}

// Rivalry: the chance she turns you away (the turn or evening is spent either way).
export function refuseTag(p) {
  return p > 0 ? h('span.down', { title: 'High rivalry. If she refuses, the time is spent and stress rises.' }, `${Math.round(p * 100)}% she refuses · `) : null;
}
