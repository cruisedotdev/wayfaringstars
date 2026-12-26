// Scene interpreter. An event's `beats` is a list played top to bottom through an `io` adapter
// (the browser UI or the headless bot). See docs/CONTENT_GUIDE.md for the authoring format.
//
// String shorthand:
//   "luft: words"   dialogue from a registered speaker id
//   "~ words"       quiet / dim narration
//   "!! caption"    noise: a hyperacusis quicktime event, the caption over the wave (engine/qte.js)
//   "<3 caption"    heartbeat: a quicktime event, the caption over the heart (engine/heart.js; path.heart)
//   "--"            a breath: an empty beat / divider
//   anything else   narration
import { evalCond, describeCond, checkChance, stressTierOf } from './conditions.js';
import { applyEffects } from './effects.js';
import { pickVoiceLine } from './life.js';
import { fmtMoney } from './util.js';
import { noiseBeat } from './qte.js';
import { heartBeat } from './heart.js';

export async function playEvent(game, io, event, extra = {}) {
  const ctx = game.ctx({ event, ...extra });
  ctx.voice = { used: false, kind: event.kind || 'story' };
  game.markSeen(event.id);
  if (event.cooldown) game.state.cooldown[event.id] = game.state.absTurn + event.cooldown;
  const beats = typeof event.beats === 'function' ? event.beats(ctx) : event.beats;
  await io.sceneStart({ id: event.id, title: fmt(event.title || '', ctx), sub: fmt(event.sub || '', ctx), card: event.card !== false, kind: event.kind || 'story', ...(event.tint ? { tint: event.tint } : {}) });
  let i = 0;
  const top = beats || [];
  let guard = 0;
  while (i < top.length && guard++ < 5000) {
    const sig = await runBeat(game, io, top[i], ctx);
    if (sig?.end) break;
    if (sig?.goto) {
      const at = top.findIndex((b) => b && typeof b === 'object' && b.label === sig.goto);
      if (at < 0) throw new Error(`goto: unknown label "${sig.goto}" in ${event.id}`);
      i = at + 1;
      continue;
    }
    i += 1;
  }
  await io.sceneEnd({ id: event.id });
}

async function runBeats(game, io, beats, ctx) {
  if (!beats) return null;
  const list = Array.isArray(beats) ? beats : [beats];
  for (const b of list) {
    const sig = await runBeat(game, io, b, ctx);
    if (sig) return sig;
  }
  return null;
}

async function runBeat(game, io, beat, ctx) {
  if (beat == null) return null;
  if (game.state.pendingEnding && !ctx.event?.isEnding) return { end: true };
  if (typeof beat === 'function') return runBeats(game, io, beat(ctx), ctx);
  if (Array.isArray(beat)) return runBeats(game, io, beat, ctx);
  if (typeof beat === 'string') {
    const l = parseLine(game, fmt(beat, ctx));
    if (l.speaker && voiceGone(game, l.speaker.id, ctx)) return null;
    if (l.style === 'noise') return noiseBeat(game, io, l.text, ctx);
    if (l.style === 'heart') return heartBeat(game, io, l.text, ctx);
    await io.line(l);
    if (l.speaker) await maybeIntrude(game, io, ctx, l.speaker.id);
    return null;
  }
  if (beat.label) return null;
  if (beat.goto) return { goto: beat.goto };
  if (beat.end) return { end: true };
  if (beat.when && !evalCond(beat.when, ctx)) return null;

  if (beat.say || beat.text) {
    const sp = beat.say ? game.speaker(beat.say === 'player' ? game.state.speaker : beat.say) : null;
    // tint: the words in a colour (Agnes Khan: the goddesses, and Eejee's light).
    await io.line({ speaker: sp, text: fmt(beat.text, ctx), style: beat.style || (sp ? 'say' : 'narr'), ...(beat.tint ? { tint: beat.tint } : {}) });
  }
  // lines: [{ text, tint }] under a card (Agnes Khan: a line from each goddess on an ending's card).
  if (beat.card) await io.card({ title: fmt(beat.card, ctx), sub: fmt(beat.sub || '', ctx), ...(beat.lines ? { lines: beat.lines.map((l) => ({ text: fmt(l.text, ctx), tint: l.tint })) } : {}) });
  if (beat.vote) await voteBeat(io, beat.vote);
  // A music cue (ui/score.js): a track that plays through once, from here, over whatever comes next.
  // Only the browser plays it.
  if (beat.cue) await io.cue?.(beat.cue);
  // A visual or sound effect of the browser's own (ui/khan): the headless player skips it.
  if (beat.fx) await io.fx?.(beat.fx, beat);
  // A small game of a path's own inside a scene: { widget: name, spec: {…} | (ctx) => {…}, done:
  // (ctx, result) => beats }. The browser draws it (ui/khan/widgets.js); a bot plays spec.bot.
  if (beat.widget) {
    const spec = typeof beat.spec === 'function' ? beat.spec(ctx) : beat.spec || {};
    const res = io.widget ? await io.widget(beat.widget, spec) : undefined;
    const sig = await runBeats(game, io, beat.done ? beat.done(ctx, res) : null, ctx);
    if (sig) return sig;
  }
  if (beat.do) {
    const summary = applyEffects(beat.do, ctx);
    if (summary.length && !beat.silent) await io.effects(summary);
    if (game.state.pendingEnding) return { end: true };
  }
  if (beat.if) {
    const branch = evalCond(beat.if, ctx) ? beat.then : beat.else;
    const sig = await runBeats(game, io, branch, ctx);
    if (sig) return sig;
  }
  if (beat.random) {
    const opts = beat.random;
    const pick = opts[Math.floor(game.rng.next() * opts.length)];
    const sig = await runBeats(game, io, pick, ctx);
    if (sig) return sig;
  }
  if (beat.check) {
    const sig = await runCheck(game, io, beat, ctx);
    if (sig) return sig;
  }
  if (beat.choice) {
    const sig = await runChoice(game, io, beat, ctx);
    if (sig) return sig;
  }
  return null;
}

// A committee vote (König's motions, committee.js): { title, seats: [{ id, name, short, vote }],
// head: { name, vote | null }, fors, ags, abs, tie, tieText, carried, won, lines }. vote is 'for' |
// 'against' | 'abstain'. The browser plays it as a hemicycle (ui/vote.js); anything else gets the count.
async function voteBeat(io, v) {
  if (io.vote) return io.vote(v);
  const names = (k) => v.seats.filter((x) => x.vote === k).map((x) => x.short).join(', ') || 'nobody';
  await io.line({ text: `FOR (${v.fors}): ${names('for')}`, style: 'sys' });
  await io.line({ text: `AGAINST (${v.ags}): ${names('against')}`, style: 'sys' });
  if (v.abs) await io.line({ text: `ABSTAINING (${v.abs}): ${names('abstain')}`, style: 'sys' });
  if (v.tieText) await io.line({ text: v.tieText, style: 'sys' });
  await io.line({ text: v.carried ? 'CARRIED.' : 'FALLS.', style: 'sys' });
}

// The inner voice has gone quiet for good (path.innerVoice.gone): its lines are skipped.
export function voiceGone(game, speakerId, ctx = game.ctx()) {
  const conf = game.path.innerVoice;
  return !!(conf?.gone && speakerId === conf.speaker && evalCond(conf.gone, ctx));
}

// The inner voice breaks in after someone else speaks, at most once a scene (see engine/life.js).
async function maybeIntrude(game, io, ctx, speakerId) {
  const v = ctx.voice;
  if (!v || v.used || v.kind !== 'story' || ctx.isEnding) return;
  const conf = game.path.innerVoice;
  if (!conf || speakerId === game.state.speaker || speakerId === conf.speaker) return;
  const line = pickVoiceLine(game, ctx, speakerId);
  if (!line) return;
  v.used = true;
  const sp = game.speaker(conf.speaker);
  await io.line({ speaker: sp, text: fmt(line, ctx), style: 'say', intrude: true });
}

// Stress makes some checks harder: Charisma from Frayed up.
function stressPenalty(game, c) {
  if (c.stat !== 'charisma') return 0;
  const tier = stressTierOf(game);
  return { frayed: 50, strained: 80, breaking: 110 }[tier] || 0;
}

function checkValue(game, c) {
  if (c.stat) {
    const pen = stressPenalty(game, c);
    // path.checkPenalty(game, check) → { pen, why } (König: Pressure makes the room harder).
    const pp = game.path.checkPenalty?.(game, c) || null;
    const name = game.content.statById[c.stat]?.name ?? c.stat;
    const why = [pen ? stressTierOf(game) : null, pp?.pen ? pp.why : null].filter(Boolean);
    return { value: game.state.stats[c.stat] - pen - (pp?.pen || 0), label: why.length ? `${name} (${why.join(', ')})` : name };
  }
  if (c.meter) return { value: game.state.m[c.meter] ?? 0, label: game.meterDef(c.meter)?.label ?? c.meter };
  if (c.bond) return { value: game.bond(c.bond).bond, label: `Bond (${game.name(c.bond)})` };
  return { value: 0, label: '?' };
}

export function checkOdds(game, c) {
  const { value } = checkValue(game, c);
  return checkChance(value, c.dc, c.spread ?? (c.stat ? 70 : 15));
}

async function runCheck(game, io, beat, ctx) {
  const c = beat.check;
  const { label } = checkValue(game, c);
  const p = checkOdds(game, c);
  const ok = game.rng.next() < p;
  await io.check({ label: c.label || label, chance: p, success: ok });
  return runBeats(game, io, ok ? beat.pass : beat.fail, ctx);
}

async function runChoice(game, io, beat, ctx) {
  const visible = beat.choice.filter((o) => !(o.hide && !evalCond(o.req, ctx)) && (!o.if || evalCond(o.if, ctx)));
  const options = visible.map((o) => {
    const locked = o.req ? !evalCond(o.req, ctx) : false;
    // lockText: an in-character reason instead of the requirement ("You can't make yourself say it.").
    const out = { text: fmt(o.text, ctx), locked, reason: locked ? (o.lockText ? fmt(o.lockText, ctx) : (describeCond(o.req, game) || 'Locked')) : null, lockStyle: locked && o.lockText ? 'inner' : null };
    if (o.kind && !locked) {
      const tier = stressTierOf(game);
      if (tier !== 'steady') out.hint = [o.hint ? fmt(o.hint, ctx) : null, `costs stress when ${tier}`].filter(Boolean).join(' · ');
    }
    if (o.check) {
      const { label } = checkValue(game, o.check);
      out.odds = checkOdds(game, o.check);
      out.checkLabel = o.check.label || label;
    }
    if (o.hint && !out.hint) out.hint = fmt(o.hint, ctx);
    // tag: a short label under the button (König's votes: 'In Support'), tagTone: for its colour.
    if (o.tag) { out.tag = fmt(o.tag, ctx); out.tagTone = o.tagTone || null; }
    // eejee: the option Eejee wants (Agnes Khan): it shimmers. light: the option is a coloured light.
    if (o.eejee) out.eejee = game.path.eejeeWords?.(game, o) || [];
    if (o.light) out.light = o.light;
    return out;
  });
  if (!options.some((o) => !o.locked)) {
    // Safety net: never trap the player behind a wall of locked options.
    options.push({ text: '…', locked: false });
    visible.push({ text: '…' });
  }
  const idx = await io.choose({ prompt: beat.prompt ? fmt(beat.prompt, ctx) : null, options });
  const opt = visible[idx];
  const asked = visible.find((o, i) => o.eejee && !options[i].locked);
  if (asked && game.path.onEejee) {
    const lines = applyEffects(game.path.onEejee(game, asked, asked === opt) || {}, ctx);
    if (lines.length) await io.effects(lines);
  }
  ctx.choice = opt;
  if (opt.say !== false && opt.echo) await io.line({ speaker: game.speaker(game.state.speaker), text: fmt(opt.echo, ctx), style: 'say' });
  // Kind replies cost more when she's frayed: being gentle takes something out of her.
  const kindCost = opt.kind ? ({ frayed: 3, strained: 5, breaking: 7 }[stressTierOf(game)] || 0) : 0;
  if (opt.do || kindCost) {
    const summary = applyEffects([opt.do, kindCost ? { m: { stress: kindCost } } : null].filter(Boolean), ctx);
    if (summary.length) await io.effects(summary);
    if (game.state.pendingEnding) return { end: true };
  }
  if (opt.check) {
    const sig = await runCheck(game, io, { check: opt.check, pass: opt.pass, fail: opt.fail }, ctx);
    if (sig) return sig;
  }
  return runBeats(game, io, opt.then, ctx);
}

export function parseLine(game, str) {
  if (str === '--') return { text: '', style: 'pause' };
  if (str.startsWith('!! ')) return { text: str.slice(3), style: 'noise' };
  if (str.startsWith('<3 ')) return { text: str.slice(3), style: 'heart' };
  if (str.startsWith('~ ')) return { text: str.slice(2), style: 'dim' };
  const m = /^([a-z_0-9]+): ([\s\S]*)$/.exec(str);
  if (m) {
    const id = m[1] === 'player' || m[1] === 'me' ? game.state.speaker : m[1];
    const sp = game.speaker(id);
    if (sp) return { speaker: sp, text: m[2], style: 'say' };
  }
  return { text: str, style: 'narr' };
}

// {name} {first} {race} {place} {year} {date} {house} {trainer} {director} {cast:konig} {m:honor} {flag:x}
export function fmt(text, ctx) {
  if (!text || typeof text !== 'string' || !text.includes('{')) return text;
  const g = ctx.game;
  const s = g.state;
  const last = ctx.lastRace || s.career.races.at(-1);
  return text.replace(/\{([a-zA-Z_]+)(?::([a-zA-Z_0-9]+))?\}/g, (all, key, arg) => {
    switch (key) {
      case 'name': return s.name;
      case 'first': return s.name.split(' ')[0];
      case 'last': return s.name.split(' ').slice(-1)[0];
      case 'year': return String(s.time.year);
      case 'race': return last?.name ?? 'the race';
      case 'place': return last ? ordinal(last.place) : '';
      case 'house': return g.content.houses[s.house]?.name ?? '';
      case 'trainer': return g.content.cast.trainer?.name ?? 'your trainer';
      case 'director': return g.content.cast.director?.name ?? 'the Director';
      case 'cast': return g.name(arg);
      case 'target': return ctx.target ? (arg === 'short' ? g.content.cast[ctx.target]?.short || g.name(ctx.target) : g.name(ctx.target)) : '';
      case 'gift': return ctx.gift?.name ?? '';
      case 'date': return ctx.date?.name ?? '';
      case 'money': return fmtMoney(s.m.money);
      case 'debt': return fmtMoney(s.m.debt || 0);
      case 'm': return String(Math.round(s.m[arg] ?? 0));
      case 'flag': return String(s.flags[arg] ?? '');
      case 'stat': return String(s.stats[arg] ?? '');
      default: return all;
    }
  });
}

function ordinal(n) {
  const sx = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (sx[(v - 20) % 10] || sx[v] || sx[0]);
}
