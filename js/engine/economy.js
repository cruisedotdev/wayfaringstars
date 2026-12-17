// Money: stipend and rent, the Program's prize cut, debt and its interest, the shop, gifts and
// money sent home. Free actions (shop, send home, repay) never use the turn.
import { evalCond } from './conditions.js';
import { SeededRNG } from './rng.js';
import { fmtMoney } from './util.js';
import { reaction } from './blocks.js';
import { applyEffects } from './effects.js';

export function support(game) {
  const s = game.state;
  if (s.time.phase === 'program') return 'program';
  return s.career.hail || 'solo';
}

// Monthly: stipend in, rent out, interest on debt. Returns notice text or null.
export function monthlyMoney(game) {
  const s = game.state;
  const cfg = game.content.config;
  const sup = support(game);
  const parts = [];
  const st = cfg.stipend[sup] || 0;
  if (st) { game.addMeter('money', st); parts.push(`stipend +${fmtMoney(st)}`); }
  const rent = s.time.phase === 'pre' ? 0 : Math.round((cfg.rent?.[sup] || 0) * (game.path.rentShare?.(game) ?? 1));
  if (rent) { game.addMeter('money', -rent); parts.push(`rent −${fmtMoney(rent)}`); }
  // A payment plan (flag debtPlan, from content): no interest, a fixed sum off each month instead.
  if ((s.m.debt || 0) > 0 && s.flags.debtPlan) {
    const pay = Math.max(0, Math.min(s.m.money, s.m.debt, cfg.debt.planPayment || 20000));
    if (pay) { s.m.money -= pay; s.m.debt -= pay; parts.push(`payment plan −${fmtMoney(pay)}`); }
  } else if ((s.m.debt || 0) > 0) {
    const interest = Math.max(1000, Math.round((s.m.debt * cfg.debt.interest) / 1000) * 1000);
    game.addMeter('debt', interest);
    parts.push(`interest on your debt +${fmtMoney(interest)}`);
  }
  return parts.length ? parts.join(' · ') : null;
}

// End of turn: whatever money can't cover goes on the books.
export function sweepDebt(game) {
  const s = game.state;
  if (s.m.money >= 0) return null;
  const short = -s.m.money;
  s.m.money = 0;
  game.addMeter('debt', short);
  game.log(`Short ${fmtMoney(short)}.`);
  return `You’re short ${fmtMoney(short)}. It goes on the books at ${Math.round(game.content.config.debt.interest * 100)}% a month.`;
}

export function repayDebt(game, amount) {
  const s = game.state;
  const pay = Math.max(0, Math.min(amount, s.m.money, s.m.debt));
  if (!pay) return 0;
  s.m.money -= pay;
  s.m.debt -= pay;
  game.log(`Paid ${fmtMoney(pay)} off your debt.`);
  return pay;
}

export function prizeShare(game) {
  const ps = game.content.config.prizeShare || {};
  return game.state.time.phase === 'program' ? (ps.program ?? 1) : (ps.default ?? 1);
}

// ───────────────────────── shop ─────────────────────────

export function newestOf(game) {
  const s = game.state;
  const rng = new SeededRNG(`newest-${s.seed}-${s.time.year}-${Math.floor(s.time.turn / 2)}`);
  return game.content.newest[Math.floor(rng.next() * game.content.newest.length)];
}

// Item definition for an id, including rotating 'newest:<key>' items.
export function itemDef(game, id) {
  if (String(id).startsWith('newest:')) {
    const k = id.slice(7);
    const n = game.content.newest.find((x) => x.id === k);
    return { ...game.content.items.newest, id, base: 'newest', name: n?.name || 'Something new' };
  }
  return game.content.items[id] ? { ...game.content.items[id], id, base: id } : null;
}

export function shopModel(game) {
  const s = game.state;
  const ctx = game.ctx();
  const rows = [];
  for (const [id, it] of Object.entries(game.content.items)) {
    if (it.offSale) continue;   // a disc took it off sale (disc/compile.js shop.remove)
    if (it.req && !evalCond(it.req, ctx)) continue;
    if (it.kind === 'upgrade' && s.owned[id]) { rows.push({ id, ...it, owned: true }); continue; }
    if (it.rotating) {
      const n = newestOf(game);
      rows.push({ ...it, id: `newest:${n.id}`, name: `${it.name}: ${n.name}`, afford: s.m.money >= it.price });
      continue;
    }
    rows.push({ id, ...it, afford: s.m.money >= it.price, have: s.inv[id] || 0 });
  }
  const home = game.path.sendHome ? game.content.sendHome.map((o) => ({ ...o, afford: s.m.money >= o.amount })) : [];
  return { rows, home, sendHomeTo: game.path.sendHome?.to, debt: s.m.debt || 0, money: s.m.money, inv: Object.entries(s.inv).map(([id, n]) => ({ id, n, name: itemDef(game, id)?.name || id })) };
}

// Buy an item. Returns summary lines.
export function buy(game, id) {
  const s = game.state;
  const it = itemDef(game, id);
  if (!it || s.m.money < it.price) return [];
  if (it.kind === 'upgrade' && s.owned[it.base]) return [];
  s.m.money -= it.price;
  const lines = [{ text: `−${fmtMoney(it.price)}`, tone: 'down' }];
  if (it.kind === 'upgrade') { s.owned[it.base] = true; lines.push({ text: `Got: ${it.name}`, tone: 'up' }); }
  else if (it.kind === 'service') {
    if (it.base === 'physio') {
      game.addMeter('energy', 25);
      lines.push({ text: 'Energy +25', tone: 'up' });
      if (s.injury) { s.injury.turns -= 1; if (s.injury.turns <= 0) { s.injury = null; lines.push({ text: 'Injury healed', tone: 'up' }); } }
    }
  } else { s.inv[id] = (s.inv[id] || 0) + 1; lines.push({ text: `+ ${it.name}`, tone: 'info' }); }
  // A disc's items can carry effects of their own (canon's don't).
  if (it.effects) lines.push(...applyEffects(it.effects, game.ctx()));
  game.log(`Bought: ${it.name} (${fmtMoney(it.price)}).`);
  return lines;
}

export function sendHome(game, idx) {
  const s = game.state;
  const o = game.content.sendHome[idx];
  if (!o || s.m.money < o.amount || !game.path.sendHome) return [];
  const key = `${s.time.year}-${Math.floor(s.time.turn / 2)}`;
  const already = s.sentHome[key] || 0;
  s.m.money -= o.amount;
  s.sentHome[key] = already + o.amount;
  s.flags.sentHomeTotal = (s.flags.sentHomeTotal || 0) + o.amount;
  const lines = [{ text: `−${fmtMoney(o.amount)}`, tone: 'down' }];
  // Standing comes from the first gift each month; the rest is love, which doesn't show up in standing.
  if (!already) { game.addMeter('standing', o.standing); lines.push({ text: `Standing +${o.standing}`, tone: 'up' }); }
  // Sending more the same month still helps, but less each time.
  const st = already ? Math.round(o.stress / 2) : o.stress;
  game.addMeter('stress', st);
  if (st) lines.push({ text: `Stress ${st}`, tone: 'up' });
  // Path meters the row moves (canon: Self-worth), on the first send each month.
  if (!already) for (const [k, d] of Object.entries(o.m || {})) if (game.meterDef(k)) game.addMeter(k, d);
  if (!s.flags.homeReplyAt || s.flags.homeReplyAt < s.absTurn) s.flags.homeReplyAt = s.absTurn + 2;
  game.log(`Sent ${fmtMoney(o.amount)} to ${game.path.sendHome.to}.`);
  return lines;
}

// ───────────────────────── gifts ─────────────────────────

export function giftTier(game, castId, itemId) {
  const s = game.state;
  const prefs = game.content.giftPrefs[castId] || {};
  const base = itemDef(game, itemId)?.base || itemId;
  if (prefs.repeatBored && (s.giftLog[castId] || []).includes(itemId)) return 'repeat';
  if ((prefs.love || []).includes(base)) return 'love';
  if ((prefs.like || []).includes(base)) return 'like';
  if ((prefs.dislike || []).includes(base)) return 'dislike';
  return 'neutral';
}

export function giftSpecial(game, castId, itemId) {
  const base = String(itemId).split(':')[0];
  return game.content.giftPrefs[castId]?.special?.[base] || null;
}

// Effects + a reaction line for a plain (non-special) gift.
export function giftOutcome(game, castId, itemId) {
  const s = game.state;
  // A path can take over the reaction (path.giftOverride → { tier, text, eff }, or null).
  const over = game.path.giftOverride?.(game, castId, itemId);
  if (over) return over;
  const tier = giftTier(game, castId, itemId);
  const gl = game.path.giftLines || game.content.giftLines;
  const lines = gl?.[castId]?.[tier] || game.content.giftLinesDefault[tier];
  const base = itemDef(game, itemId)?.base || itemId;
  // Item-specific lines win: giftLines[cast].items[base] = [...]
  const specific = gl?.[castId]?.items?.[base];
  const pool = specific?.length ? specific : lines;
  const text = pool[Math.floor(game.rng.next() * pool.length)].replace(/\{who\}/g, game.name(castId));
  return { tier, text, eff: { bond: { [castId]: game.content.giftBond[tier] ?? 2 }, inv: { [itemId]: -1 }, ...(tier === 'love' && Object.keys(reaction(game, 'giftLoved')).length ? { m: reaction(game, 'giftLoved') } : {}) } };
}

export function logGift(game, castId, itemId) {
  const s = game.state;
  (s.giftLog[castId] ||= []).push(itemId);
  if (s.giftLog[castId].length > 30) s.giftLog[castId].shift();
}

export function giftable(game) {
  const s = game.state;
  return Object.entries(s.inv).filter(([id, n]) => n > 0 && itemDef(game, id)?.kind === 'gift').map(([id, n]) => ({ id, n, name: itemDef(game, id).name }));
}
