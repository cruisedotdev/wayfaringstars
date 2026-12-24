// The living cast. Every turn each character picks an action of her own (train, rest, see someone,
// go out). When she picks the player, the player gets an invitation for tonight's evening; when she
// picks someone else, their relationship moves. She also sends keitai mail, has a current goal,
// and can hit a crisis of her own. Profiles: game.content.castAI (canon: content/cast_ai.js); words: path.castLife.
import { evalCond, presence, retireYear, castIs } from './conditions.js';
import { addMail, addInvite, addPeek } from './inbox.js';
import { recapNote } from './life.js';
import { fmt } from './scenes.js';
import { pickWeighted, clamp } from './util.js';

const MAX_INVITES = 2;

// Profile + the path's words, merged (arrays concatenate, objects merge one level down).
export function castAI(game, id) {
  const base = game.content.castAI[id];
  if (!base) return null;
  const extra = game.path.castLife?.[id];
  if (!extra) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(extra)) {
    if (Array.isArray(v)) out[k] = [...(base[k] || []), ...v];
    else if (v && typeof v === 'object' && !Array.isArray(v) && typeof v !== 'function') out[k] = { ...(base[k] || {}), ...v };
    else out[k] = v;
  }
  return out;
}

// Short name for prose ("Khan", "Man O’ War"): the cast's speaker tag, de-shouted.
export function prose(game, id) {
  const t = game.content.cast[id]?.short || game.name(id);
  return t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s’'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : t;
}
function short(game, id) { return prose(game, id); }

export function castState(game, id) {
  const s = game.state;
  if (!s.cast[id]) s.cast[id] = { mood: 0, stress: 20, rel: {}, act: null, tgt: null, goal: null, mailUsed: {} };
  const c = s.cast[id];
  c.rel ||= {}; c.mailUsed ||= {};
  return c;
}

export function initCast(game) {
  const s = game.state;
  if (s.flags._castInit) return;
  s.flags._castInit = true;
  for (const id of Object.keys(game.content.castAI)) castState(game, id);
  for (const [pair, v] of Object.entries(game.content.startRel)) {
    const [a, b] = pair.split(':');
    castState(game, a).rel[b] ??= v;
    castState(game, b).rel[a] ??= v;
  }
}

// Who's around to act this turn: at home (or global), not retired, and at the academy if she's a student.
export function castRoster(game) {
  const s = game.state;
  return Object.keys(game.content.castAI).filter((id) => {
    if (id === s.speaker || !game.content.cast[id]) return false;
    if (castIs(game, id, 'loner')) return false;
    const npc = s.world?.npcs[id];
    if (npc) {
      if (npc.ret) return false;
      const ra = retireYear(game, id);
      if (ra && s.time.year > ra) return false;
    }
    if (!presence(game, id).here) return false;
    const gate = game.path.socialGate?.[id];
    if (id === 'linder' && gate && !evalCond(gate.req, game.ctx())) return false;
    return true;
  });
}

// ── rivalry keeps people away (config.rivalry) ──
function rivalryConf(game) {
  return game.content.config.rivalry || {};
}
function temper(game, id) {
  return game.content.castAI[id]?.rivalryTemper ?? 1;
}

// Multiplier on how often she asks for you: 1 below `reachFrom`, down to `reachFloor`.
export function rivalryReachMult(game, id, b = game.bond(id)) {
  const R = rivalryConf(game);
  if (!R.reachSpan) return 1;
  const over = Math.max(0, (b.rivalry || 0) - R.reachFrom) * temper(game, id);
  const m = Math.max(R.reachFloor ?? 0, 1 - over / R.reachSpan);
  return (b.rstage ?? 0) >= 3 ? Math.max(0.6, m) : m;
}

// Chance she turns you away when you go to see her (0 for partners and low rivalry).
export function refuseChance(game, id) {
  // A path can decide outright (path.refuseOverride → 0..1, or null).
  const forced = game.path.refuseOverride?.(game, id);
  if (forced != null) return forced;
  const R = rivalryConf(game);
  const b = game.bond(id);
  if (!R.refuseSpan || (b.rstage ?? 0) >= 3) return 0;
  const over = Math.max(0, (b.rivalry || 0) - R.refuseFrom) * temper(game, id);
  if (!over) return 0;
  const base = Math.min(R.refuseCap ?? 1, over / R.refuseSpan);
  const ease = Math.max(0.2, Math.min(1, 1.2 - (b.bond || 0) / (R.refuseBondEase || 80)));
  return Math.round(base * ease * 100) / 100;
}

// The scene when she turns you away: path.refusals[id] (a list of beat lists) or a plain line.
export function refusalEvent(game, id) {
  const list = game.path.refusals?.[id] || game.path.refusals?._ || null;
  const beats = list?.length ? list[Math.floor(game.rng.next() * list.length)] : [`${prose(game, id)} doesn’t want to see you.`];
  return { id: `refuse.${id}`, title: `${(game.content.cast[id]?.short || game.name(id)).toUpperCase()} · NO`, card: false, kind: 'system', beats: typeof beats === 'string' ? [beats] : beats };
}

function pickLine(game, list, ctx) {
  const ok = (list || []).filter((x) => typeof x === 'string' || !x.when || evalCond(x.when, ctx));
  if (!ok.length) return null;
  const x = pickWeighted(game.rng, ok, (e) => (typeof e === 'string' ? 10 : e.weight ?? 10));
  return x;
}

function fill(t, game, a, b) {
  const pre = String(t).replace(/\{a\}/g, short(game, a)).replace(/\{b\}/g, b ? short(game, b) : '');
  return fmt(pre, game.ctx({ target: a }));
}

// She writes to you, maybe. → true if something came.
function sendMail(game, id, ctx, far = false) {
  const s = game.state;
  const rng = game.rng;
  const ai = castAI(game, id);
  const c = castState(game, id);
  const b = game.bond(id);
  if (!b.met || game.path.castMuted?.(game, id) || !(rng.next() < (ai.mailRate ? ai.mailRate(game, b) : 0))) return false;
  const pool = (ai.mail || []).filter((m) => (!far || m.far) && (!m.when || evalCond(m.when, ctx)) && !(m.once && c.mailUsed[m.id || m.text]) && (s.absTurn - (c.mailUsed[m.id || String(m.text)] ?? -99)) >= (m.cooldown ?? 12));
  if (!pool.length) return false;
  const m = pickWeighted(rng, pool, (e) => e.weight ?? 10);
  c.mailUsed[m.id || String(m.text)] = s.absTurn;
  addMail(s, id, [].concat(m.text).map((t) => fill(t, game, id)));
  return true;
}

// Main tick, at turn start (after the morning): returns { invites, mails, peeks } counts.
export function simulateCast(game) {
  const s = game.state;
  initCast(game);
  const rng = game.rng;
  const roster = castRoster(game);
  const ctx = game.ctx();
  const summary = { invites: 0, mails: 0 };
  // Monthly: pick a current goal.
  if (s.time.turn % 2 === 0) for (const id of roster) {
    const ai = castAI(game, id);
    const g = pickLine(game, ai.goals, ctx);
    if (g) castState(game, id).goal = typeof g === 'string' ? g : g.text;
  }
  for (const id of roster) {
    const ai = castAI(game, id);
    const c = castState(game, id);
    const b = game.bond(id);
    // drift back toward baseline
    c.stress = clamp(c.stress + (c.stress > 20 ? -4 : 1), 0, 100);
    if (rng.next() < 0.2) c.mood += c.mood > 0 ? -1 : c.mood < 0 ? 1 : 0;
    if (c.crisisTurns > 0) { c.crisisTurns -= 1; c.act = 'crisis'; c.tgt = null; continue; }
    const act = pickWeighted(rng, ['train', 'rest', 'see', 'out'], (a) => ({
      train: ai.train ?? 1,
      rest: (ai.rest ?? 0.5) + c.stress / 40,
      see: ai.social ?? 1,
      out: ai.out ?? 0.5,
    }[a]));
    c.act = act; c.tgt = null;
    if (act === 'rest') c.stress = clamp(c.stress - 10, 0, 100);
    if (act === 'train') c.stress = clamp(c.stress + 3, 0, 100);
    if (act === 'out' && rng.next() < 0.4) c.mood = clamp(c.mood + 1, -2, 2);
    if (act === 'see') {
      // A path can cut someone off from the player entirely (path.castMuted → no invites, no mail).
      const wantsPlayer = b.met && !game.path.castMuted?.(game, id) && rng.next() < (ai.reach ? ai.reach(game, b) * rivalryReachMult(game, id, b) : 0);
      if (wantsPlayer) {
        const hesitates = ai.hesitate && rng.next() < ai.hesitate(game, b);
        if (hesitates) {
          // Wanted to, didn't. Sometimes it leaks out as mail.
          const hm = pickLine(game, ai.hesitateMail, ctx);
          if (hm && rng.next() < 0.3) { addMail(s, id, typeof hm === 'string' ? fill(hm, game, id) : (Array.isArray(hm.text) ? hm.text : [hm.text]).map((t) => fill(t, game, id))); summary.mails++; }
          c.tgt = 'player?';
        } else if (s.invites.length < MAX_INVITES && !s.injury) {
          const inv = pickLine(game, ai.invites, ctx);
          const kind = inv && typeof inv !== 'string' ? inv.kind || 'visit' : 'visit';
          const text = inv ? fill(typeof inv === 'string' ? inv : inv.text, game, id) : `${game.name(id)} wants to see you tonight.`;
          if (addInvite(s, { from: id, kind, text })) {
            summary.invites++;
            c.tgt = 'player';
            if (rng.next() < 0.4) addPeek(s, `${(game.content.cast[id]?.short || id).toUpperCase()} · ${ai.peek || 'Socialize'} → ${s.name} (${Math.round(b.bond)})`);
          }
        }
      } else {
        const others = roster.filter((o) => o !== id && (ai.partners?.[o] ?? 0.3) > 0);
        const tgt = others.length ? pickWeighted(rng, others, (o) => (ai.partners?.[o] ?? 0.3) * (1 + Math.max(-0.8, (c.rel[o] || 0) / 100))) : null;
        if (tgt) {
          c.tgt = tgt;
          const gain = rng.int(1, 3);
          c.rel[tgt] = clamp((c.rel[tgt] || 0) + gain, -100, 100);
          const t = castState(game, tgt);
          t.rel[id] = clamp((t.rel[id] || 0) + gain, -100, 100);
          const lines = ai.lines?.see?.[tgt] || ai.lines?.see?._ || game.content.castSeeDefault;
          const l = pickLine(game, lines, ctx);
          if (l && rng.next() < 0.5) recapNote(game, fill(typeof l === 'string' ? l : l.text, game, id, tgt), 'cast');
        }
      }
    } else if (rng.next() < 0.15) {
      const l = pickLine(game, ai.lines?.[act] || game.content.castActDefault[act], ctx);
      if (l) recapNote(game, fill(typeof l === 'string' ? l : l.text, game, id), 'cast');
    }
    // Mail.
    if (sendMail(game, id, ctx)) summary.mails++;
  }
  // path.relocation.mail: the ones who stayed behind can still write to her there, but only what's marked
  // `far` (Agnes Khan on the steppe).
  const rel = game.path.relocation;
  if (rel?.mail && evalCond(rel.when, ctx)) for (const id of Object.keys(game.content.castAI)) {
    if (id !== s.speaker && !roster.includes(id) && sendMail(game, id, ctx, true)) summary.mails++;
  }
  crisisCheck(game);
  return summary;
}

// Crises: path.crises = [{ id, cast, when, need, event, missed, missedMail, turns }]
export function crisisCheck(game) {
  const s = game.state;
  const ctx = game.ctx();
  for (const cr of game.path.crises || []) {
    const key = `crisis_${cr.id}`;
    if (s.flags[key]) continue;
    if (cr.when && !evalCond(cr.when, ctx)) continue;
    const c = castState(game, cr.cast);
    c.crisisTurns = cr.turns ?? 2;
    // A crisis hits hard by default; `castEffect: { stress, mood }` overrides (e.g. a relief).
    c.stress = clamp(c.stress + (cr.castEffect?.stress ?? 30), 0, 100);
    c.mood = cr.castEffect?.mood ?? -2;
    if (!cr.need || evalCond(cr.need, ctx)) {
      s.flags[key] = 'open';
      if (cr.event) s.queue.push({ id: cr.event, at: s.absTurn });
    } else {
      s.flags[key] = 'missed';
      if (cr.missed) s.queue.push({ id: cr.missed, at: s.absTurn + 1 });
      if (cr.missedMail) addMail(s, cr.missedMail.from || cr.cast, cr.missedMail.text);
    }
  }
}

// After the world races: what the cast did on the track this turn (for crises, mood, chatter).
export function castRaceResults(game, results) {
  const s = game.state;
  s.lastCastResults = results;
  for (const r of results) {
    if (!game.content.castAI[r.id]) continue;
    const c = castState(game, r.id);
    if (r.place === 1) { c.mood = clamp(c.mood + 1, -2, 2); c.stress = clamp(c.stress - 10, 0, 100); recapNote(game, `${short(game, r.id)} won the ${r.race}.`, 'cast'); }
    else if (r.grade === 'G1' && r.place >= 6) { c.mood = clamp(c.mood - 1, -2, 2); c.stress = clamp(c.stress + 15, 0, 100); recapNote(game, `${short(game, r.id)} finished ${r.place}th in the ${r.race}.`, 'cast'); }
  }
}

// Declining an invitation (or letting it lapse). Returns effects.
export function declineEffects(game, inv) {
  const ai = castAI(game, inv.from);
  return ai?.decline || {};
}
