// The evening phase: after every day action, one more choice. See someone (with a gift, or to make
// a move), go on a date, drink or don't, call home, sleep early, introduce two people, or answer an
// invitation from someone who picked you this turn. Invitations you don't take lapse at turn end.
//
// Content hooks (all optional): pools `invite:<id>:<kind>` · `invite:<id>` · `evening:<id>` ·
// `date:<place>` · `date` · `drink:<where>` · `call:home` · `intro:<a>:<b>` · `intro` · `sleep`.
// Path data: path.dates, path.romances, path.callHome, path.eveningText.
import { applyEffects } from './effects.js';
import { evalCond, describeCond, checkChance, castIs } from './conditions.js';
import { fromPool, eventById } from './events.js';
import { playEvent, fmt } from './scenes.js';
import { moveState, stageName } from './romance.js';
import { giftable, giftTier, giftSpecial, giftOutcome, logGift, itemDef } from './economy.js';
import { declineEffects, refuseChance, refusalEvent } from './castsim.js';
import { noticeRolls, suspect } from './vice.js';
import { castRel, presence, retireYear } from './conditions.js';
import { fmtMoney } from './util.js';
import { reaction, traitUnlocks } from './blocks.js';

// The player has moved (path.relocation, e.g. home to Bavaria): its text and labels win.
function relocated(game) {
  const rel = game.path.relocation;
  return rel && evalCond(rel.when, game.ctx()) ? rel : null;
}

function text(game, key) {
  const t = relocated(game)?.eveningText?.[key] || game.path.eveningText?.[key] || game.content.eveningText[key] || [''];
  return Array.isArray(t) ? t[Math.floor(game.rng.next() * t.length)] : t;
}

function sensitive(game) {
  const s = game.state;
  return s.traits.some((t) => game.content.traits[t]?.race?.noiseSensitivity) && !s.traits.some((t) => game.content.traits[t]?.race?.noiseImmune);
}

function socialPeople(game) {
  const s = game.state;
  return Object.entries(s.bonds)
    .filter(([id, b]) => b.met && game.content.cast[id] && id !== s.speaker && !game.content.cast[id].noSocial && !castIs(game, id, 'loner'))
    .map(([id, b]) => {
      const npc = s.world.npcs[id];
      const pr = presence(game, id);
      const away = !pr.here;
      const ra = retireYear(game, id);
      const gone = npc?.cast && ra && s.time.year > ra && game.path.goneAfterRetire?.includes(id) && !castIs(game, id, 'global');
      const gate = game.path.socialGate?.[id];
      const gateOk = !gate || evalCond(gate.req, game.ctx());
      const mv = moveState(game, id);
      return {
        id, name: game.name(id), color: game.content.cast[id].color, bond: b.bond, rivalry: b.rivalry, rstage: b.rstage ?? 0, refuse: (s.invites || []).some((iv) => iv.from === id) ? 0 : refuseChance(game, id),
        locked: away || gone || !gateOk, reason: away ? pr.reason : gone ? 'Moved away' : (!gateOk ? (gate.reason || describeCond(gate.req, game) || 'Unavailable') : null),
        canMove: mv.ok, moveCooling: mv.cooling, romanceable: !!game.path.romances?.[id],
      };
    });
}

export function eveningModel(game) {
  const s = game.state;
  const people = socialPeople(game);
  const partners = people.filter((p) => p.rstage >= 3 && !p.locked);
  const partner = partners[0];
  const opts = [];
  const invites = (s.invites || []).map((iv, idx) => ({ idx, ...iv, name: game.name(iv.from), color: game.content.cast[iv.from]?.color, bond: game.bond(iv.from).bond }));
  opts.push({ id: 'visit', label: 'See someone', desc: 'Bring a gift, socialize, or romance.', people, gifts: giftable(game), locked: !people.some((p) => !p.locked), reason: 'No one to see' });
  if (partner) {
    const places = (game.path.dates || []).filter((d) => !d.when || evalCond(d.when, game.ctx())).map((d) => ({ ...d, afford: s.m.money >= (d.price || 0), loud: !!d.loud && sensitive(game), taste: d.taste?.[partner.id] }));
    opts.push({ id: 'date', label: 'A date', desc: `Take ${partners.map((p) => p.name).join(' or ')} out. Raises bond and lowers stress, if she likes the place.`, target: partner.id, partners: partners.map((p) => p.id), places });
  }
  const temptation = s.m.alcohol >= 40 || s.vice?.dry > 0 && s.m.alcohol >= 60;
  // Drinking is only on the menu once it's a habit (alcohol level 1, Thirsty, or worse). Sober
  // Lüft doesn't think of it.
  // (path.drinkOptionAt: König's career has it from day one.)
  if (s.m.alcohol >= (game.path.drinkOptionAt ?? game.content.config.drinkOptionAt ?? 20)) opts.push({
    id: 'drink', label: 'Drink', temptation,
    desc: s.m.alcohol >= 60 && s.vice?.dry > 0 ? 'Ends withdrawal. Takes the edge off.' : 'Takes the edge off.',
    where: [
      { id: 'machine', label: 'A can of beer from the machine behind Dormitory B', cost: 600 },
      { id: 'room', label: 'Alone in your room', cost: 1500 },
      { id: 'bar', label: 'The bar with no name', cost: 5000 },
    ].map((w) => ({ ...w, label: drinkPlace(game, w.id).label || w.label })),
  });
  if (game.path.callHome) {
    // path.callHome.lockIf / lockReason (canon: Silence, deaf).
    const ch = game.path.callHome;
    const deaf = !!(ch.lockIf && evalCond(ch.lockIf, game.ctx()));
    const val = (v) => (typeof v === 'function' ? v(game) : v);
    opts.push({ id: 'call', label: val(ch.label) || 'Call home', desc: val(ch.desc) || '', cost: ch.cost ?? 1000,
      locked: deaf, reason: deaf ? ch.lockReason || 'Locked.' : null });
  }
  if (traitUnlocks(game, 'evening').includes('trouble')) opts.push({ id: 'trouble', label: 'Go looking for trouble', desc: 'Lowers stress. Risks injury, standing and money.' });
  // path.eveningOptions: [{ id, label, desc, when, req, reason, event | pool }]: a career's own evenings
  // (Agnes Khan: a vigil).
  for (const o of game.path.eveningOptions || []) {
    if (o.when && !evalCond(o.when, game.ctx())) continue;
    const ok = !o.req || evalCond(o.req, game.ctx());
    opts.push({ id: `path:${o.id}`, label: o.label, desc: o.desc, locked: !ok, reason: ok ? null : o.reason || describeCond(o.req, game) });
  }
  opts.push({ id: 'sleep', label: 'Sleep early', desc: 'Extra energy & stress reduction.' });
  const intro = introPairs(game, people);
  if (intro.length) opts.push({ id: 'introduce', label: 'Introduce two people', desc: 'Get two of them talking.', pairs: intro, locked: s.stats.charisma < 200, reason: 'Charisma E (200)' });
  return { invites, options: opts, withdrawal: (s.m.alcohol >= 60 && (s.vice?.dry ?? 0) > 0), stress: s.m.stress, energy: s.m.energy };
}

function introPairs(game, people) {
  const open = people.filter((p) => !p.locked && game.content.cast[p.id]?.racer);
  const out = [];
  for (let i = 0; i < open.length; i++) for (let j = i + 1; j < open.length; j++) {
    const a = open[i].id; const b = open[j].id;
    out.push({ a, b, rel: castRel(game.state, `${a}:${b}`), label: `${game.name(a)} & ${game.name(b)}` });
  }
  return out;
}

async function vignette(game, io, title, line, eff, ctx = game.ctx()) {
  await io.sceneStart({ id: `eve.${title}`, title, card: false, kind: 'action' });
  if (line) await io.line({ text: fmt(line, ctx), style: 'narr' });
  const lines = applyEffects(eff, ctx);
  if (lines.length) await io.effects(lines);
  await io.sceneEnd({});
}

function socialGain(game, base) {
  const s = game.state;
  const at = s.time.phase === 'post' && s.career.hail !== 'tracen' ? 0.6 : 1;
  return Math.max(1, Math.round(base * (1 + s.stats.charisma / 700) * at));
}

function chatterLine(game, id) {
  const ctx = game.ctx({ target: id });
  const list = (game.content.cast[id]?.chatter || []).filter((c) => typeof c === 'string' || !c.when || evalCond(c.when, ctx));
  const special = list.filter((c) => typeof c !== 'string');
  const pool = special.length && game.rng.next() < 0.6 ? special : list;
  const c = pool.length ? pool[Math.floor(game.rng.next() * pool.length)] : `You spend the evening with ${game.name(id)}.`;
  return typeof c === 'string' ? c : c.text;
}

export async function performEvening(game, io, sel) {
  const s = game.state;
  const pending = (s.invites || []).slice();
  // Invitations not taken lapse; some people mind.
  // Spending the evening with someone who asked counts as saying yes.
  const declined = pending.filter((iv, i) => !(sel.action === 'invite' && i === sel.idx) && !(['visit', 'date'].includes(sel.action) && sel.target === iv.from));
  if (declined.length) {
    const lines = applyEffects(declined.map((iv) => declineEffects(game, iv)), game.ctx());
    await io.notify(`You let ${declined.map((iv) => game.name(iv.from)).join(' and ')} down tonight.${lines.length ? ' ' + lines.map((l) => l.text).join(' · ') : ''}`);
  }
  s.invites = [];
  // She asked for you tonight, so she won't turn you away.
  if (sel.target && pending.some((iv) => iv.from === sel.target)) sel = { ...sel, invited: true };
  if (sel.action.startsWith('path:')) {
    const o = (game.path.eveningOptions || []).find((x) => `path:${x.id}` === sel.action);
    const ev = o?.event ? eventById(game, o.event) : o?.pool ? fromPool(game, o.pool) : null;
    if (ev) return playEvent(game, io, ev);
    return sleepEarly(game, io);
  }
  switch (sel.action) {
    case 'invite': return acceptInvite(game, io, pending[sel.idx]);
    case 'visit': return visit(game, io, sel);
    case 'date': return date(game, io, sel);
    case 'drink': return drink(game, io, sel.where || 'machine');
    case 'call': return callHome(game, io);
    case 'trouble': return trouble(game, io);
    case 'introduce': return introduce(game, io, sel.a, sel.b);
    case 'sleep':
    default: return sleepEarly(game, io);
  }
}

async function acceptInvite(game, io, inv) {
  if (!inv) return sleepEarly(game, io);
  const s = game.state;
  const id = inv.from;
  const b = game.bond(id);
  const extra = { target: id, invite: inv };
  // Someone else reached out, so the bond moves less than when you start it.
  const eff = { bond: { [id]: socialGain(game, game.rng.int(3, 5)) } };
  if (b.bond >= (game.content.config.stress?.trustBond ?? 40)) eff.m = { stress: -5 };
  const ev = fromPool(game, [`invite:${id}:${inv.kind}`, `invite:${id}`], extra);
  if (ev) {
    await playEvent(game, io, ev, extra);
    const lines = applyEffects(eff, game.ctx(extra));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  } else {
    await vignette(game, io, `${game.content.cast[id]?.short || game.name(id).toUpperCase()} · TONIGHT`, chatterLine(game, id), eff, game.ctx(extra));
  }
  hungoverNotice(game, id);
}

function hungoverNotice(game, id) {
  const s = game.state;
  if (s.morning?.id === 'hungover' && game.rng.next() < 0.3) suspect(game, id, 1);
}

async function visit(game, io, sel) {
  const s = game.state;
  const id = sel.target;
  if (sel.move) return makeMove(game, io, id);
  const extra = { target: id };
  // A strong enough rival can turn you away at the door. The evening's gone; the gift stays in your bag.
  if (!sel.invited && game.rng.next() < refuseChance(game, id)) {
    await playEvent(game, io, refusalEvent(game, id), extra);
    const lines = applyEffects({ m: { ...(game.content.config.rivalry?.refuseCost || {}) } }, game.ctx(extra));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
    game.log(`${game.name(id)} wouldn’t see you.`);
    return;
  }
  if (sel.gift) return giveGift(game, io, id, sel.gift);
  const b = game.bond(id);
  const eff = { bond: { [id]: socialGain(game, game.rng.int(4, 6)) } };
  if (b.bond >= (game.content.config.stress?.trustBond ?? 40)) eff.m = { stress: -6 };
  const ev = fromPool(game, `evening:${id}`, extra);
  if (ev) {
    await playEvent(game, io, ev, extra);
    const lines = applyEffects(eff, game.ctx(extra));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  } else {
    await vignette(game, io, `EVENING · ${game.content.cast[id]?.short || game.name(id).toUpperCase()}`, chatterLine(game, id), eff, game.ctx(extra));
  }
  hungoverNotice(game, id);
}

export async function giveGift(game, io, id, itemId) {
  const it = itemDef(game, itemId);
  if (!it || !(game.state.inv[itemId] > 0)) return;
  const extra = { target: id, gift: { id: it.base, item: itemId, name: it.name, tier: giftTier(game, id, itemId) } };
  const special = giftSpecial(game, id, itemId);
  if (special && game.content.eventIndex[special]) {
    applyEffects({ inv: { [itemId]: -1 } }, game.ctx(extra));
    logGift(game, id, itemId);
    await playEvent(game, io, eventById(game, special), extra);
    return;
  }
  const out = giftOutcome(game, id, itemId);
  logGift(game, id, itemId);
  const ev = fromPool(game, [`gift:${id}:${it.base}`, `gift:${id}:${out.tier}`], extra);
  if (ev) {
    await playEvent(game, io, ev, extra);
    const lines = applyEffects(out.eff, game.ctx(extra));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
    return;
  }
  await vignette(game, io, `A GIFT · ${it.name.toUpperCase()}`, out.text, out.eff, game.ctx(extra));
}

async function makeMove(game, io, id) {
  const s = game.state;
  const mv = moveState(game, id);
  const r = mv.def;
  if (!r) return sleepEarly(game, io);
  const ready = (b) => r.ready ? evalCond(r.ready, game.ctx({ target: id })) : true;
  const extra = { target: id };
  if (mv.stage >= 2 && ready()) {
    await playEvent(game, io, eventById(game, r.yes), extra);
  } else {
    const b = game.bond(id);
    b.rcool = s.absTurn + (r.cooldown ?? 6);
    await playEvent(game, io, eventById(game, r.no), extra);
  }
}

async function date(game, io, sel) {
  const s = game.state;
  const place = (game.path.dates || []).find((d) => d.id === sel.place);
  const id = sel.target;
  if (!place || !id) return sleepEarly(game, io);
  const b = game.bond(id);
  b.dates = (b.dates || 0) + 1;
  const tier = place.taste?.[id] || 'neutral';
  const eff = { m: { money: -(place.price || 0) }, bond: { [id]: { love: 6, like: 4, neutral: 2, dislike: -2 }[tier] } };
  eff.m.stress = { love: -10, like: -6, neutral: -3, dislike: 2 }[tier];
  if (place.loud && sensitive(game)) {
    eff.m.stress += s.owned?.earplugs ? 3 : 8;
    Object.assign(eff.m, reaction(game, 'loudDate'));
  }
  if (tier === 'love') Object.assign(eff.m, reaction(game, 'dateLoved'));
  const extra = { target: id, date: { ...place, tier } };
  const ev = fromPool(game, [`date:${place.id}`, 'date'], extra);
  if (ev) {
    await playEvent(game, io, ev, extra);
    const lines = applyEffects(eff, game.ctx(extra));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  } else {
    await vignette(game, io, `A DATE · ${place.name.toUpperCase()}`, place.line || `You take ${game.name(id)} to ${place.name}.`, eff, game.ctx(extra));
  }
  game.log(`A date with ${game.name(id)}: ${place.name}. (${stageName(game, b.rstage)})`);
}

const DRINK = {
  machine: { alcohol: 8, stress: -10, money: -600, title: 'THE MACHINE BEHIND DORM B', key: 'drinkMachine' },
  room: { alcohol: 10, stress: -12, money: -1500, title: 'ROOM 214, LIGHTS OFF', key: 'drinkRoom' },
  bar: { alcohol: 13, stress: -14, money: -5000, title: 'A BAR WITH NO NAME', key: 'drinkBar' },
};

// Where she drinks depends on where she lives: the dorm (Program, or a Tracen alumna), her own
// room in Fuchu (hail no one, or expelled), or wherever path.relocation put her.
function drinkPlace(game, where) {
  const s = game.state;
  const rel = relocated(game);
  if (rel) return { label: rel.drinkLabels?.[where], title: rel.drinkTitles?.[where] };
  const dorm = s.time.phase !== 'post' || s.career.hail === 'tracen';
  if (dorm) return {};
  return {
    machine: { label: 'A can of beer from the machine on the corner', title: 'THE MACHINE ON THE CORNER' },
    room: { title: 'LIGHTS OFF' },
  }[where] || {};
}

async function drink(game, io, where) {
  const s = game.state;
  const d = { ...(DRINK[where] || DRINK.machine) };
  d.title = drinkPlace(game, where).title || d.title;
  const extra = { where };
  const eff = { m: { alcohol: d.alcohol, stress: d.stress, money: d.money } };
  // In withdrawal it stops the shaking, which is the worst thing about it.
  if (s.m.alcohol >= 60 && (s.vice?.dry ?? 0) > 0) eff.m.stress -= 6;
  const ev = fromPool(game, `drink:${where}`, extra);
  if (ev) {
    await playEvent(game, io, ev, extra);
    const lines = applyEffects(eff, game.ctx(extra));
    lines.push(...suspect(game, noticeRolls(game, where), 1));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  } else {
    await io.sceneStart({ id: `eve.drink.${where}`, title: d.title, card: false, kind: 'action' });
    await io.line({ text: text(game, d.key), style: 'narr' });
    const lines = applyEffects(eff, game.ctx(extra));
    lines.push(...suspect(game, noticeRolls(game, where), 1));
    await io.effects(lines);
    await io.sceneEnd({});
  }
}

async function callHome(game, io) {
  const s = game.state;
  const c = game.path.callHome || {};
  const eff = { m: { money: -(c.cost ?? 1000), stress: -6, ...reaction(game, 'callHome') } };
  const ev = game.rng.next() < 0.7 ? fromPool(game, 'call:home') : null;
  if (ev) {
    await playEvent(game, io, ev);
    const lines = applyEffects(eff, game.ctx());
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
  } else {
    await vignette(game, io, ((typeof c.title === 'function' ? c.title(game) : c.title) || 'CALLING HOME'), text(game, 'call'), eff);
  }
}

// Numb only: walk out into the night and see what happens (pool `evening:trouble`).
async function trouble(game, io) {
  const ev = fromPool(game, 'evening:trouble');
  if (ev) { await playEvent(game, io, ev); return; }
  await vignette(game, io, 'OUT', text(game, 'trouble'), { m: { stress: -6, energy: -10, standing: -2 } });
}

async function sleepEarly(game, io) {
  const s = game.state;
  s.sleptEarly = true;
  const strained = s.m.stress >= 60;
  const eff = { m: { energy: 10, stress: strained ? -1 : -3 } };
  const ev = game.rng.next() < 0.15 ? fromPool(game, 'sleep') : null;
  if (ev) { await playEvent(game, io, ev); applyEffects(eff, game.ctx()); return; }
  await vignette(game, io, 'LIGHTS OUT', text(game, 'sleep'), eff);
}

async function introduce(game, io, a, b) {
  const s = game.state;
  const extra = { pair: [a, b], target: a };
  const ev = fromPool(game, [`intro:${a}:${b}`, `intro:${b}:${a}`, 'intro'], extra);
  const odds = checkChance(s.stats.charisma, 380, 70);
  const ok = game.rng.next() < odds;
  const eff = ok ? { rel: { [`${a}:${b}`]: 10 }, bond: { [a]: 2, [b]: 2 } } : { rel: { [`${a}:${b}`]: -6 }, m: { stress: 3 } };
  if (ev) {
    // Show the roll first, so the scene that follows reads as its result.
    await io.sceneStart({ id: 'eve.intro.roll', title: 'INTRODUCTIONS', sub: `${game.name(a)} & ${game.name(b)}`, card: false, kind: 'action' });
    await io.check({ label: 'Charisma', chance: odds, success: ok });
    await io.sceneEnd({});
    await playEvent(game, io, ev, { ...extra, introOk: ok });
    const lines = applyEffects(eff, game.ctx(extra));
    if (lines.length) await io.notify(lines.map((l) => l.text).join(' · '));
    return;
  }
  await io.sceneStart({ id: 'eve.intro', title: 'INTRODUCTIONS', card: false, kind: 'action' });
  await io.line({ text: `You sit ${game.name(a)} and ${game.name(b)} down at the same table.`, style: 'narr' });
  await io.check({ label: 'Charisma', chance: odds, success: ok });
  await io.line({ text: ok ? 'By the end of the evening they’re talking to each other more than to you.' : 'It goes badly. You spend the evening refereeing.', style: 'narr' });
  await io.effects(applyEffects(eff, game.ctx(extra)));
  await io.sceneEnd({});
}
