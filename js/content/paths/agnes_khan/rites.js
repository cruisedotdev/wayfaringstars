// Agnes Khan's scenes that are mostly code: the dream every night, the church, the vigil, the push, and
// the words before a race with her rival in it. Built from the live state, with lines from the text files:
//   DREAM (dreams.js) · CHURCH (church.js) · each rival's `push` and `raceday` (rival_*.js, year1.js)
import { fromPool } from '../../../engine/events.js';
import { evalCond } from '../../../engine/conditions.js';
import { fmtMoney } from '../../../engine/util.js';
import { applyEffects } from '../../../engine/effects.js';
import { GOD, GODS, godOf, godName, tier, kh, target, pushHit, pushNumbers, rivalState, hateOf, moneyScale, hateWord, strainWord, LEVEL } from './mech.js';
import { afterEvening, command } from './eejee.js';

// A line list may hold { when, text } entries; the plain ones are always in.
const usable = (list, ctx) => (list || []).filter((x) => typeof x === 'string' || Array.isArray(x) || !x.when || evalCond(x.when, ctx));
// Picks from a list without repeating until the rest have been used (remembered per key in state.kh.used).
export function pickFresh(game, key, list, ctx = game.ctx()) {
  const ok = usable(list, ctx);
  if (!ok.length) return null;
  const k = kh(game);
  const id = (x) => { const t = JSON.stringify(x.text ?? x.beats ?? x); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h; };
  let used = k.used[key] || [];
  let left = ok.filter((x) => !used.includes(id(x)));
  if (!left.length) { used = used.slice(-1); left = ok.filter((x) => !used.includes(id(x))); if (!left.length) left = ok; }
  // Lines that need something to be true are worth more than the ones that are always there.
  const special = left.filter((x) => x.when);
  const pool = special.length && game.rng.next() < 0.6 ? special : left;
  const x = pool[Math.floor(game.rng.next() * pool.length)];
  k.used[key] = [...used, id(x)].slice(-60);
  return x;
}
// One version of a push: a list of beats, or { when, beats } for one that needs something to be true.
const versionOf = (x) => (x && !Array.isArray(x) && typeof x === 'object' && x.beats ? x.beats : x);
const textOf = (x) => (typeof x === 'string' || Array.isArray(x) ? x : x?.text ?? x?.beats);

// An event from a pool, played inside this scene (no labels or gotos in those). → beats, or null
export function nest(game, pool, extra = {}) {
  const ev = fromPool(game, pool, extra);
  if (!ev) return null;
  game.markSeen(ev.id);
  if (ev.cooldown) game.state.cooldown[ev.id] = game.state.absTurn + ev.cooldown;
  return typeof ev.beats === 'function' ? ev.beats(game.ctx({ event: ev, ...extra })) : ev.beats;
}

// ───────────────────────── the dream ─────────────────────────
const AWAKE = ['drink', 'trouble', 'path:vigil'];

// path.night(game, evening) → the event for tonight, or null (she's awake).
export function night(game, ev) {
  const s = game.state;
  const eff = afterEvening(game, ev);
  if (eff) { const lines = applyEffects(eff, game.ctx()); if (lines.length) game.notice(lines.map((l) => l.text).join(' · ')); }
  if (s.time.phase === 'pre' || s.flags.horror || s.flags.war || s.pendingEnding) return null;
  if (!ev || AWAKE.includes(ev.action)) return null;
  return game.content.eventIndex['khan.dream'];
}

export function dreamBeats(ctx, DREAM) {
  const game = ctx.game;
  const k = kh(game);
  k.dreamt = game.state.absTurn;
  game.state.flags.dreams = (game.state.flags.dreams || 0) + 1;
  const special = nest(game, 'dream:special');
  if (special) return [{ fx: 'dream', on: true }, special, { fx: 'dream', on: false }];
  const open = textOf(pickFresh(game, 'dream.open', DREAM.open, ctx));
  return [
    { fx: 'dream', on: true },
    open,
    { choice: [
      ...GODS.map((g) => ({ text: godName(game, g), light: GOD[g].color, then: () => visit(game, g, DREAM) })),
      { text: 'Stay where you are', then: () => [textOf(pickFresh(game, 'dream.stay', DREAM.stay, ctx)), { do: { m: { heresy: 1 } } }] },
    ] },
    { fx: 'dream', on: false },
  ];
}

// Walking to one of them.
function visit(game, g, DREAM) {
  const ctx = game.ctx({ god: g });
  const t = tier(game, g);
  kh(game).lastGod = g;
  if (t < 0) return [textOf(pickFresh(game, `dream.turned.${g}`, DREAM.turned[g], ctx)), { do: { m: { [GOD[g].m]: 1.5, heresy: -1 } } }];
  // A written scene first, whenever one has come due.
  const story = nest(game, `dream:${g}`, { god: g });
  if (story) return [story, { do: { m: { [GOD[g].m]: 2.6, heresy: -1 } } }];
  if (game.rng.next() < (t >= 3 ? 0.15 : 0.28)) return [textOf(pickFresh(game, `dream.ignored.${g}`, DREAM.ignored[g], ctx)), { do: { m: { [GOD[g].m]: 0.4 } } }];
  const small = pickFresh(game, `dream.small.${g}`, (DREAM.small[g] || []).filter((x) => (x.tier ? t >= x.tier[0] && t <= x.tier[1] : true)), ctx);
  return [small?.beats || textOf(small), { do: { m: { [GOD[g].m]: 1.9, heresy: -1, stress: -2 } } }];
}

// ───────────────────────── the church ─────────────────────────
export function churchBeats(ctx, CHURCH) {
  const game = ctx.game;
  const s = game.state;
  const k = kh(game);
  const f = s.flags;
  const pay = () => Math.round((game.rng.int(24, 38) * 1000 * moneyScale(game)) / 1000) * 1000;
  const count = (x) => { k.church[x] += 1; f[`church_${x}`] = k.church[x]; };
  // The longer scenes turn up between the short ones, not all at once at the start.
  // (THE FIRST SERMON is the first time she preaches, always.)
  const long = (what) => ((what === 'preach' && k.church.preach === 1) || (k.church[what] > 1 && game.rng.next() < 0.55) ? nest(game, `church:${what}`) : null);
  const scene = (what) => [long(what) || textOf(pickFresh(game, `church.${what}`, CHURCH[what], ctx))];
  const gods = (n) => Object.fromEntries(GODS.map((g) => [GOD[g].m, n]));
  return [
    textOf(pickFresh(game, 'church.open', CHURCH.open, ctx)),
    { choice: [
      { text: 'Pray', hint: 'Heresy and stress down', then: () => { count('pray'); return [...scene('pray'), { do: { m: { heresy: -6, stress: -8, energy: -4, ...gods(0.6) } } }]; } },
      { text: 'Work', hint: 'Money · tiring', then: () => { count('work'); return [...scene('work'), { do: { m: { money: pay(), energy: -14, heresy: -1 }, bond: { priestess: 3 } } }]; } },
      { text: 'Make an offering', hint: 'Heresy down · one of them is pleased', then: () => { count('offer'); return [...scene('offer'), offering(game)]; } },
      { text: 'Preach', hint: 'Heresy down · Charisma', then: () => {
        count('preach');
        return [...scene('preach'), { check: { stat: 'charisma', dc: 260 + Math.min(160, k.church.preach * 14), label: 'Preaching' },
          pass: [textOf(pickFresh(game, 'church.heard', CHURCH.heard, ctx)), { do: { m: { heresy: -5, standing: 1, renown: 60, energy: -8, gDarley: 1.2 }, stats: { charisma: 6 }, add: { heard: 1 } } }],
          fail: [textOf(pickFresh(game, 'church.unheard', CHURCH.unheard, ctx)), { do: { m: { heresy: -2, stress: 4, energy: -8 }, stats: { charisma: 3, willpower: 3 } } }] }];
      } },
    ] },
  ];
}
function offering(game) {
  const s = game.state;
  const give = (n) => GODS.map((g) => ({ text: godName(game, g).replace(/^The /, 'The '), light: GOD[g].color, do: { m: { [GOD[g].m]: n } } }));
  return { choice: [
    { text: 'Milk and mandarins', hint: fmtMoney(2000), req: { money: { gte: 2000 } }, do: { m: { money: -2000, heresy: -3 } }, then: [{ choice: give(1.2), prompt: 'For whom?' }] },
    { text: 'Everything you earned this week', hint: fmtMoney(30000), req: { money: { gte: 30000 } }, do: { m: { money: -30000, heresy: -6 } }, then: [{ choice: give(2.4), prompt: 'For whom?' }] },
    { text: 'Milk, and a little of your own blood', hint: 'Energy −15', hide: true, req: { all: [{ notFlag: 'chu_stopped' }, { meter: 'energy', gte: 30 }] }, do: { m: { energy: -15, heresy: -6 }, add: { blood: 1 } }, then: [{ choice: give(2.8), prompt: 'For whom?' }] },
  ] };
}

// Once the priestess has made her promise, it's one night a month (church.js khan.church.stop).
export const vigilAllowed = (game) => game.state.flags.chu_stopped !== 'vigil' || !kh(game).vigils.some((t) => game.state.absTurn - t < 2);
// ── the vigil (an evening; no dream) ──
export function vigilBeats(ctx, CHURCH) {
  const game = ctx.game;
  const s = game.state;
  kh(game).vigils.push(s.absTurn);
  s.flags.vigilRun = kh(game).vigils.length;
  const over = s.flags.vigilRun >= 3;
  return [
    (over || (kh(game).vigils.length && game.rng.next() < 0.55) ? nest(game, 'vigil') : null) || textOf(pickFresh(game, 'vigil', CHURCH.vigil, ctx)),
    { do: { m: { heresy: -7, energy: over ? -30 : -18, stress: over ? 8 : 3, gDarley: 1, gGodolphin: 1, gByerley: 1.8 } } },
  ];
}

// ───────────────────────── the push ─────────────────────────
const HINT = { mercy: 'She rests', mild: 'Hate +', hard: 'Hate ++ · wears her down', cruel: 'Hate +++ · could break her' };

// texts: { <id>: { open: [], methods: [{ id, label, level, sore, when, req, beats: [[…], …] }] } }
export function pushBeats(ctx, texts) {
  const game = ctx.game;
  const id = target(game);
  if (!id) return ['There’s nobody to push.'];
  const P = texts[id] || { open: [], methods: [] };
  const r = rivalState(game, id);
  const methods = P.methods.filter((m) => !m.when || evalCond(m.when, ctx));
  return [
    textOf(pickFresh(game, `push.open.${id}`, P.open, ctx)),
    { text: `${hateWord(hateOf(game, id))}. ${strainWord(r.strain)}.`, style: 'sys' },
    { choice: [
      ...methods.map((m) => {
        const n = pushNumbers(game, id, m);
        const worn = m.level !== 'mercy' && n.fr < 0.6;
        const lit = command(game)?.sel.action === 'path:push' && (m.level === 'cruel' || (m.level === 'hard' && !methods.some((x) => x.level === 'cruel')));
        return {
          text: m.label, req: m.req,
          hint: [HINT[m.level], m.sore ? 'sore spot' : null, worn ? 'she’s used to it' : null].filter(Boolean).join(' · '),
          ...(lit ? { tag: '..!', tagTone: 'eejee' } : {}),
          then: () => [versionOf(pickFresh(game, `push.${id}.${m.id}`, m.beats, ctx)), { do: pushHit(game, id, m) }, m.after ? m.after : null],
        };
      }),
      { text: 'Not today', then: ['You turn around and go home.', { do: { m: { heresy: 2 } } }] },
    ] },
  ];
}

// ── before a race she's in ──
export function beforeRace(game, race, ids) {
  const id = target(game);
  if (!id || !ids.includes(id)) return null;
  return game.content.eventIndex['khan.raceday'];
}
export function racedayBeats(ctx, texts) {
  const game = ctx.game;
  const id = target(game);
  const T = texts[id] || {};
  const k = kh(game);
  const go = (how, eff) => () => { k.raceDay = { how, abs: game.state.absTurn }; if (how !== 'own') { const r = rivalState(game, id); r.strain = Math.min(99, r.strain + { pray: 2, heels: 5, provoke: 9 }[how]); } return [textOf(pickFresh(game, `raceday.${id}.${how}`, T[how], ctx)), eff ? { do: eff } : null]; };
  return [
    textOf(pickFresh(game, `raceday.${id}`, T.open, ctx)),
    { choice: [
      { text: 'Pray at her', hint: 'She runs a little harder', then: go('pray', { rivalry: { [id]: 3 }, m: { heresy: -2 } }) },
      { text: 'Sit on her heels', hint: 'She runs harder · you tire', then: go('heels', { rivalry: { [id]: 4 }, raceMod: { stats: { stamina: 0.95 }, label: 'on her heels' } }) },
      { text: 'Provoke her', hint: 'She runs much harder · wears her down', then: go('provoke', { rivalry: { [id]: 6 }, m: { standing: -1 }, add: { trouble: 3 } }) },
      { text: 'Run your own race', hint: 'Nothing', then: go('own', null) },
    ] },
  ];
}
export { godOf, LEVEL };
