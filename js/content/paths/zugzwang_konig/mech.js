// Zugzwang König's career: the machinery (docs/konig/PLAN.md §1). The committee's numbers are in
// committee.js; this file wires them into the turn, and runs the things that end the career, the
// war's front line, and the scenes that are mostly code (House Business).
//
// Flags this file owns (the text files read them, and set the ones marked ←):
//   head ←            Head of Estate (set by the death fax, Late July 2003)
//   motherDead ←      Spießkönig has died
//   crowned ←         the coronation in the yard after the Program (or after the recall)
//   griefUntil        absolute turn the Grieving trait lifts
//   funeralAway       home for the funeral (August 2003): no racing
//   tried_alcohol / tried_gambling   the habit shows in CONDITION from now on
//   endBy / failWhy   why the career ended ('ninety' | 'fail' | 'war' | 'crown'; failWhy:
//                     'minimum' | 'deadline' | 'pressure' | 'alcohol' | 'vote')
//   luftEnd           Lüft at graduation: 'canon' | 'crown' | 'home' | 'own'
//   luftHail          where Lüft goes: 'free' | 'house' | 'tracen'
//   warOn / warEnd    the war ('german' | 'french' | 'peace'); warStartAbs; warFundedAt
//   venusSaved / venusLeft ←   Strasbourg
//   recalled          pulled out of the Program for the war
import { SeededRNG } from '../../../engine/rng.js';
import { resolveEnding } from '../../../engine/progression.js';
import { fmtMoney } from '../../../engine/util.js';
import { evalCond } from '../../../engine/conditions.js';
import * as C from './committee.js';

const ABS = (year, turn) => (year - 2002) * 24 + turn;
export const DEADLINE_ABS = ABS(C.DEADLINE.year, C.DEADLINE.turn);

// ── ending the career ──
export function endCareer(game, by, why = null) {
  const s = game.state;
  if (s.pendingEnding) return;
  s.flags.endBy = by;
  if (why) s.flags.failWhy = why;
  s.pendingEnding = resolveEnding(game);
}

// Turn end, after everything else (path.hooks.turnEnd). → effects
export function turnEnd(game) {
  const s = game.state;
  const f = s.flags;
  if (s.time.phase === 'pre') return null;
  const eff = { m: {}, flags: {} };
  // The habits show once she's tried them.
  if ((s.m.alcohol ?? 0) > 0 && !f.tried_alcohol) eff.flags.tried_alcohol = true;
  if ((s.m.gambling ?? 0) > 0 && !f.tried_gambling) eff.flags.tried_gambling = true;
  // The houses' races run this turn.
  for (const r of C.judgeGoals(game)) {
    eff.m[C.meterOf(r.goal.house)] = (eff.m[C.meterOf(r.goal.house)] || 0) + r.delta;
    eff.m.pressure = (eff.m.pressure || 0) + (r.delta < 0 ? (r.delta <= -15 ? 10 : 5) : -4);
    game.notice(`${r.text} ${C.HOUSE_BY_ID[r.goal.house].short} ${r.delta > 0 ? '+' : ''}${r.delta}.`, r.delta > 0 ? 'good' : 'bad');
  }
  // Pressure creeps (PLAN §4, 121): the chair, the war, and every house that's unhappy with her.
  const creep = C.pressureCreep(game);
  if (creep) eff.m.pressure = (eff.m.pressure || 0) + creep;
  // Decay.
  for (const [k, v] of Object.entries(C.decay(game))) eff.m[k] = (eff.m[k] || 0) + v;
  // The treasury, monthly.
  const t = C.treasuryMonth(game);
  if (t) eff.m.treasury = (eff.m.treasury || 0) + t;
  // House Schulz keeps the place running: a little calm.
  if (C.boon(game, 'schulz') && s.m.stress > 0) eff.m.stress = (eff.m.stress || 0) - 1;
  // House Fritz, pleased, sends pocket money (before she's Head) or adds to the treasury.
  if (C.boon(game, 'fritz') && s.time.turn % 2 === 1) { if (f.head) eff.m.treasury = (eff.m.treasury || 0) + 10; else eff.m.money = (eff.m.money || 0) + 50000; }
  return eff;
}

// Checks that can end the run, after the turn's changes (rule 'turnEnd', last).
export function endChecks(game) {
  const s = game.state;
  const f = s.flags;
  if (s.time.phase === 'pre' || s.pendingEnding) return;
  C.remember(game);
  // (At war, or after it while the aftermath plays: the war's ending.)
  const war = C.atWar(game) || !!f.warEnd;
  // The war's first three months carry her: she can't break yet (the order needs Pressure 50+, and
  // Strasbourg and the recall land on top of it). It holds at 85, so she comes out of them with room.
  if (C.atWar(game) && s.absTurn - (f.warStartAbs ?? -99) < WAR_GRACE && (s.m.pressure ?? 0) > GRACE_CAP) s.m.pressure = GRACE_CAP;
  // A warning at 85, once each time she climbs there.
  const P = s.m.pressure ?? 0;
  if (P >= 85 && P < 100 && !f.pWarned) {
    f.pWarned = true;
    game.notice(war ? `Pressure ${Math.round(P)}. At 100 you break, and the house loses the war.` : `Pressure ${Math.round(P)}. At 100 you break, and it’s over.`, 'big');
  } else if (P < 75 && f.pWarned) f.pWarned = false;
  if ((s.m.pressure ?? 0) >= 100) return endCareer(game, war ? 'war' : 'fail', 'pressure');
  if ((s.m.alcohol ?? 0) >= 90) return endCareer(game, war ? 'war' : 'fail', 'alcohol');
  // The war's over: the aftermath plays out first (war_world.js konig.war.after.*, the last one sets
  // warAfterDone), eight turns at most. Nothing else ends it in between.
  if (f.warEnd) {
    if (f.warAfterDone || s.absTurn - (f.warEndAbs ?? s.absTurn) >= AFTER_MAX) return endCareer(game, 'war');
    return;
  }
  if (f.voteLost) return endCareer(game, 'fail', 'vote');
  if (f.crownLost) return endCareer(game, 'crown');
  // After the coronation, a 95 average (C.NINETY) ends it at once. (Not at war: the war decides.)
  if (f.crowned && !C.atWar(game) && C.average(game) >= C.NINETY) return endCareer(game, 'ninety');
  // The deadline holds even if she was never crowned (a recall that skipped it, a scene that didn't play).
  if (!C.atWar(game) && s.absTurn >= DEADLINE_ABS) return endCareer(game, C.average(game) >= C.NINETY ? 'ninety' : 'fail', 'deadline');
}

const AFTER_MAX = 8;
const WAR_GRACE = 6;
const GRACE_CAP = 85;

// A spike (index.js rules): +n Pressure, but never past 85 from the spike alone.
export const spike = (n) => (ctx) => {
  const s = ctx.game.state;
  const p = s.m.pressure ?? 0;
  s.m.pressure = Math.max(p, Math.min(85, p + n));
};

// Late December (rule 'yearEnd'): the year's minimum. (Not once the war's over: its ending waits.)
export function yearEndCheck(game) {
  const s = game.state;
  if (s.pendingEnding || s.flags.warEnd) return;
  const min = C.yearMinimum(game);
  if (min == null) return;
  if (C.average(game) < min) {
    if (C.atWar(game)) { s.flags.warEnd = 'french'; s.flags.housesFell = true; return endCareer(game, 'war'); }
    return endCareer(game, 'fail', 'minimum');
  }
}

// ── turn start ──
export function turnStart(game) {
  const s = game.state;
  const f = s.flags;
  const eff = { flags: {} };
  // The Khan × Lüft coin (PLAN §1, 62).
  if (!f.klFate) eff.flags.klFate = new SeededRNG(`kl-${s.seed}`).next() < 0.5 ? 'together' : 'apart';
  // Grief lifts.
  if (f.griefUntil != null && s.absTurn >= f.griefUntil && s.traits.includes('grieving')) eff.traits = { remove: ['grieving'] };
  // Home for the funeral: Early and Late August 2003.
  eff.flags.funeralAway = s.time.year === 2003 && (s.time.turn === 14 || s.time.turn === 15) && !!f.motherDead;
  // Zange shows on the board only in years she races.
  eff.flags.zRacing = !!(f.zWithKonig && f.zSentRacing);
  // What this turn holds (the text files gate on these): a committee session, a house acting
  // against her, the vote, how the month went at the front.
  eff.flags.sessionNow = sessionDue(game);
  eff.flags.sabotage = sabotageHouse(game) || false;
  eff.flags.voteNow = voteDue(game);
  const wm = warMonth(game);
  eff.flags.warMonth = wm?.kind || false;
  if (wm?.kind === 'peace') eff.flags.warEnd = 'peace';
  else if (wm) {
    f.warLast = wm.kind;
    // Venus saved: peace comes seven months in, guaranteed (PLAN §1, 82), so the front can't end
    // it first; it stalls short of either end.
    const lo = f.venusSaved ? 5 : 0, hi = f.venusSaved ? 95 : 100;
    const front = Math.max(lo, Math.min(hi, (s.m.front ?? 50) + wm.delta));
    eff.m = { front: front - (s.m.front ?? 50) };
    if (front >= 100) eff.flags.warEnd = 'german';
    else if (front <= 0) eff.flags.warEnd = 'french';
  }
  if (eff.flags.warEnd) eff.flags.warEndAbs = s.absTurn;
  // The wire, every turn at war (war_world.js ticker; PLAN §4, 127): one line in THIS MORNING.
  if (C.atWar(game) && !eff.flags.warEnd) {
    const line = tickerLine(game);
    if (line) s.turnNotes.push(`WIRE · ${line}`);
  }
  // January: the houses name their races.
  if (s.time.turn === 0 && s.time.phase !== 'pre') {
    const text = C.pickGoals(game);
    if (text) game.notice(text, 'big');
  }
  // …and enter her for them.
  if (s.time.phase !== 'pre') for (const n of C.enterGoals(game)) game.notice(n, 'bad');
  return eff;
}

// One line off the wire: one the player hasn't seen, that fits the month (path.warTicker: { id, text,
// when?, last?: 'german' | 'stalemate' | 'french', months?: [lo, hi] }).
function tickerLine(game) {
  const s = game.state;
  const f = s.flags;
  const list = game.path.warTicker || [];
  if (!list.length) return null;
  const k = (s.kp ||= { goals: [], last: {}, touch: {} });
  const seen = (k.ticker ||= []);
  const month = Math.max(0, Math.ceil((s.absTurn - (f.warStartAbs ?? s.absTurn)) / 2));
  const ctx = game.ctx();
  const ok = list.filter((t) => !seen.includes(t.id)
    && (!t.last || t.last === (f.warMonth || f.warLast))
    && (!t.months || (month >= t.months[0] && month <= (t.months[1] ?? 99)))
    && (!t.when || evalCond(t.when, ctx)));
  if (!ok.length) return null;
  const t = ok[Math.floor(new SeededRNG(`wire-${s.seed}-${s.absTurn}`).next() * ok.length)];
  seen.push(t.id);
  return typeof t.text === 'function' ? t.text(game) : t.text;
}

// ── race results ──
export function raceResult(game, rec) {
  const s = game.state;
  const eff = { m: {}, add: {}, flags: {} };
  const graded = ['G1', 'G2', 'G3'].includes(rec.grade);
  if (rec.place === 1) {
    eff.flags.lossStreak = 0;
    eff.m.pressure = -6;
    eff.m.honor = { G1: 3, G2: 2, G3: 1 }[rec.grade] || 0;
    // Wins land less the more of them she expects. Under 30, not at all.
    if (s.m.worth >= 30) eff.m.worth = rec.grade === 'G1' ? 1 : 0;
    if (s.flags.head) eff.m.treasury = { G1: 30, G2: 12, G3: 8 }[rec.grade] || 3;
    // Man O' War hears about the big ones (cohort.js resets it once she's said something).
    if (rec.grade === 'G1') eff.add.mowNews = 1;
  } else {
    eff.add.lossStreak = 1;
    let p = graded && rec.place >= 4 ? 8 : 4;
    if ((s.flags.lossStreak || 0) + 1 >= 2) p += 6;
    eff.m.pressure = p;
    // The World No.1 doesn't lose. When she does, it costs her.
    eff.m.worth = rec.grade === 'G1' ? (rec.place >= 4 ? -4 : -2) : -1;
    eff.m.honor = rec.grade === 'G1' && rec.place >= 4 ? -3 : -1;
    // A big loss dents her standing floor for a year (world.playerDents).
    if (rec.grade === 'G1' && rec.place >= 4) (s.world.playerDents ||= []).push([s.world.t, rec.place >= 8 ? 160 : 90]);
  }
  for (const [id, v] of Object.entries(C.raceTaste(game, rec))) eff.m[C.meterOf(id)] = (eff.m[C.meterOf(id)] || 0) + v;
  // The crown bid (PLAN §1, 50): Lüft ahead of her at the 2005 Krönungsrennen takes the crown.
  if (rec.raceId === 'konigsstatten-kronungsrennen' && s.flags.luftEnd === 'crown' && s.time.year === 2005) {
    const lp = rec.cast?.luft;
    eff.flags.crownRun = true;
    if (lp && lp < rec.place) eff.flags.crownLost = true;
    else eff.flags.crownKept = true;
  }
  return eff;
}

// ── who she spends her days with (engine afterAction) ──
export function afterAction(game, sel) {
  const d = C.companyTaste(game, sel);
  // What eases Pressure (PLAN §4, 121): a day off, somewhere quiet, the people who love her.
  const ease = C.pressureEase(game, sel);
  if (!Object.keys(d).length) return ease ? { m: { pressure: -ease } } : null;
  // Training only counts for Linder once a month.
  if (d.linder && sel.action === 'train') {
    if (game.state.flags._linderTrainAt != null && game.state.absTurn - game.state.flags._linderTrainAt < 2) delete d.linder;
    else game.state.flags._linderTrainAt = game.state.absTurn;
  }
  if (!Object.keys(d).length) return ease ? { m: { pressure: -ease } } : null;
  return { m: { ...Object.fromEntries(Object.entries(d).map(([id, v]) => [C.meterOf(id), v])), ...(ease ? { pressure: -ease } : {}) } };
}

// ── the graduation verdict on Lüft (PLAN §1, 49) ──
export function luftVerdict(game) {
  const s = game.state;
  const b = s.bonds.luft || { bond: 0, rivalry: 0 };
  const f = s.flags;
  let end;
  if (b.bond >= 60 && b.rivalry >= 60) end = 'canon';
  else if (b.rivalry >= 60) end = 'crown';
  else if (b.bond >= 60) end = 'home';
  else end = 'own';
  const hail = end === 'crown' || end === 'home' ? 'house' : end === 'canon' ? 'free' : (f.luftDrinking ? 'free' : 'tracen');
  f.luftEnd = end;
  f.luftHail = hail;
  // Khan goes where Lüft goes, if they're together (PLAN §1, 63).
  if (f.klTogether && !f.klBroken) f.khanWithLuft = hail;
  return end;
}

// ── House Business (path action; PLAN §1, 29 and 102) ──
// Pick a house, then how: go yourself, send an envoy, or pay (the treasury once she's Head; before
// that, a small gift from her own pocket). Flavor lines: houses_text.js BUSINESS.
export function businessBeats(game, BUSINESS) {
  const s = game.state;
  const f = s.flags;
  const half = !f.head;
  const pick = (arr) => (arr?.length ? arr[Math.floor(game.rng.next() * arr.length)] : null);
  const scale = (v) => Math.max(1, Math.round(v * (half ? 0.5 : 1)));
  const envoys = [];
  if ((s.bonds.linder?.bond ?? 0) >= 30 && !f.linderGone) envoys.push({ id: 'linder', v: 3, text: 'Send Linder.' });
  if ((s.bonds.luft?.bond ?? 0) >= 60 && (s.time.phase === 'post' ? f.luftHail === 'house' : true)) envoys.push({ id: 'luft', v: 4, text: 'Send Lüft.' });
  if (f.zWithKonig) envoys.push({ id: 'zange', v: 5, text: 'Send Zange.' });
  // High Pressure: the houses can tell (×0.75 at 50+, ×0.5 at 75+). Its rival loses a little.
  const ps = C.pressureScale(game);
  // A choice's hint: what it moves (the houses by short name, then energy and stress).
  const SHORT = Object.fromEntries(C.HOUSES.map((x) => [x.meter, x.short]));
  const sign = (n) => (n > 0 ? `+${n}` : `−${-n}`);
  // (As the change will land: game.scaleGain bends rises by Honor, traits, difficulty.)
  const says = (m) => Object.entries(m).filter(([k, n]) => n && (SHORT[k] || k === 'energy' || k === 'stress'))
    .map(([k, n]) => `${SHORT[k] || (k === 'energy' ? 'Energy' : 'Stress')} ${sign(Math.round(game.scaleGain?.(k, n) ?? n))}.`).join(' ');
  const houseOpts = C.HOUSES.map((h) => {
    const v = Math.round(s.m[h.meter] ?? 0);
    const lines = BUSINESS[h.id] || {};
    const sub = [];
    // Seen to lately: half (PLAN §4, 115).
    const worn = C.wornOut(game, h.id);
    // (Feared, features/traits.js: the houses go along, but they don't warm to her: ×0.75.)
    const fe = game.state.traits.includes('k_feared') ? 0.75 : 1;
    const g = (n) => (n <= 0 ? n : Math.max(1, Math.round(n * ps * fe * (worn ? 0.5 : 1))));
    const rival = C.RIVAL[h.id];
    // (Halved while her mother runs the house.)
    const rc = half ? Math.ceil(C.RIVAL_COST / 2) : C.RIVAL_COST;
    const rm = rival ? { [C.meterOf(rival)]: -rc } : {};
    const note = (how) => ({ fn: (ctx) => { C.businessNote(ctx.game, h.id, how); return []; } });
    const tag = (who) => (who === 'zange' && h.id !== 'beowulf' ? { [h.meter]: g(scale(2)), hBeowulf: 1 } : who === 'luft' && (h.id === 'geriat' || h.id === 'beowulf') ? { [h.meter]: -2 } : null);
    // Going yourself isn't halved: a call from the heiress counts. In person, after the Program, more.
    const goM = { [h.meter]: g(s.time.phase === 'post' ? 9 : 7), ...rm, energy: -10, stress: 3 };
    sub.push({ text: 'Go yourself.', hint: says(goM), do: { m: goM, ...note('go') },
      then: [pick(lines.visit) || `You spend the day at ${h.name}.`] });
    for (const e of envoys) {
      const t = tag(e.id);
      const m = t ? { ...t, ...(t[h.meter] > 0 ? rm : {}) } : { [h.meter]: g(scale(e.v)), ...rm };
      sub.push({ text: e.text, hint: says(m), do: { m, bond: e.id === 'zange' ? {} : { [e.id]: 1 }, ...note('envoy') },
        then: [pick(lines[`envoy_${e.id}`]) || pick(lines.envoy) || `${game.name(e.id)} goes to ${h.name} for you.`] });
    }
    if (f.head) {
      // Dearer every time in a year: the houses learn what she'll pay.
      const cost = Math.round(80 * (1 + 0.25 * C.paidThisYear(game)) / 5) * 5;
      sub.push({ text: `Pay for something they want. (Treasury −€${cost}k)`, req: { meter: 'treasury', gte: cost }, lockText: 'The treasury can’t cover it.', hint: says({ [h.meter]: g(9), ...rm }),
        do: { m: { [h.meter]: g(9), ...rm, treasury: -cost }, ...note('pay') }, then: [pick(lines.pay) || `The money goes to ${h.name}.`] });
    } else {
      const cost = 60000;
      sub.push({ text: `Send a gift from your own money. (${fmtMoney(cost)})`, req: { money: { gte: cost } }, lockText: 'You can’t afford it.', hint: says({ [h.meter]: g(2), ...rm }),
        do: { m: { [h.meter]: g(2), ...rm, money: -cost }, ...note('gift') }, then: [pick(lines.gift) || `You send ${h.name} a gift with a card in your own hand.`] });
    }
    const hint = [rival ? `Rival: ${C.HOUSE_BY_ID[rival].short}.` : null, worn ? 'Seen to lately: half.' : null, ps < 1 ? 'High Pressure: less.' : null].filter(Boolean).join(' ');
    return { text: `${h.name} · ${v}%`, hint, then: [
      pick(lines.arrive) || `${h.name}.`,
      { prompt: 'How?', choice: sub },
    ] };
  });
  return [
    half ? 'Your mother decides. Envoys and gifts count half.' : 'Pick one house to see to.',
    { prompt: 'Which house?', choice: houseOpts },
  ];
}

// ── sessions (bimonthly) and penalties ──
// Turn start, every other month: the session (flag sessionNow; houses_text.js
// konig.session.*). Sabotage: a house under 25 may act against her, about once a season (flag
// sabotage = the house; konig.house.sabotage.<house>); House Beowulf, pleased, keeps
// most of it off her. The vote: rating ≤3 once she's Head (event konig.vote).
export const sessionDue = (game) => {
  const s = game.state;
  const funeral = s.time.year === 2003 && s.time.turn >= 13 && s.time.turn <= 15;
  return s.time.phase !== 'pre' && s.absTurn % 4 === 1 && !funeral;
};
export function sabotageHouse(game) {
  const s = game.state;
  if (s.time.phase === 'pre' || s.time.turn % 2 !== 0) return null;
  const sour = C.HOUSES.filter((h) => (s.m[h.meter] ?? 0) < 25);
  if (!sour.length) return null;
  const p = C.boon(game, 'beowulf') ? 0.08 : 0.2;
  const rng = new SeededRNG(`sab-${s.seed}-${s.absTurn}`);
  if (rng.next() >= p) return null;
  return rng.pick(sour).id;
}
export const voteDue = (game) => {
  const s = game.state;
  return !!s.flags.head && C.rating(game) <= 3 && s.absTurn - (s.flags.voteAt ?? -99) >= 12 && !C.atWar(game);
};

// ── the war (PLAN §1, 77–87; §5, 139–141) ──
// The front: 0 = French victory, 100 = German victory; 50 at the start. Every turn a roll picks how
// it went (flag warMonth = 'german' | 'stalemate' | 'french'; war.js plays a month scene on the first
// turn of each month). The roll is the council's (features/war_council.js councilRoll: her order,
// the funding in the last two months, the knights at the front, her visit); warMonth reads it.
// Venus saved at Strasbourg: peace talks seven months (PEACE_AT turns) in, always.
export const PEACE_AT = 14;
export function warStart(game) {
  const s = game.state;
  const f = s.flags;
  f.warOn = true;
  f.warStage = 6;
  f.warStartAbs = s.absTurn;
  s.m.front = 50;
  // Still at Tracen: recalled. The Program ends for her (PLAN §1, 78).
  if (s.time.phase === 'program') {
    f.recalled = true;
    s.career.status = 'graduate';
    s.time.phase = 'post';
    luftVerdict(game);
    s.queue.push({ id: 'konig.luft.verdict', at: s.absTurn + 2 });
    s.career.hail = 'house';
    game.path.onHail?.(game, 'house');
  }
  return ['THE WAR BEGINS.'];
}
export function warMonth(game) {
  const s = game.state;
  const f = s.flags;
  if (!C.atWar(game) || s.absTurn === f.warStartAbs) return null;
  if (f.venusSaved && s.absTurn - f.warStartAbs >= PEACE_AT) return { kind: 'peace' };
  // The council's roll for this turn (made just before, in its turnStart hook).
  const cm = s.kp?.council?.month;
  if (cm && cm.abs === s.absTurn) return { kind: cm.kind, delta: cm.delta };
  // (Without the council: the plain roll.)
  const rng = new SeededRNG(`war-${s.seed}-${s.absTurn}`);
  const funded = f.warFundedAt != null && s.absTurn - f.warFundedAt <= 4;
  // No cap (PLAN §1, 82): it ends when the front reaches either end, however long that takes.
  // Funded, she usually wins it; unfunded, she usually loses it.
  const [g, st] = funded ? [0.5, 0.25] : [0.25, 0.35];
  const r = rng.next();
  const kind = r < g ? 'german' : r < g + st ? 'stalemate' : 'french';
  const delta = kind === 'german' ? rng.int(4, 8) : kind === 'french' ? -rng.int(4, 8) : rng.int(-2, 2);
  return { kind, delta };
}
export function fundWar(game, source) {
  const s = game.state;
  const f = s.flags;
  if (!C.atWar(game)) return 'There’s no war to pay for.';
  if (f.warFundedAt === s.absTurn) return 'Already signed this turn.';
  if (source === 'treasury') {
    if ((s.m.treasury ?? 0) < 100) return 'The treasury can’t cover it.';
    s.m.treasury -= 100;
  } else {
    if (s.m.money < 3000000) return 'You don’t have it.';
    s.m.money -= 3000000;
  }
  f.warFundedAt = s.absTurn;
  f.warFunds = (f.warFunds || 0) + 1;
  s.m.front = Math.min(100, (s.m.front ?? 50) + 2);
  s.m.hBeowulf = Math.min(100, (s.m.hBeowulf ?? 0) + 2);
  return source === 'treasury' ? 'Funded for four turns. Treasury −€100k. Front +2. Beowulf +2.' : `Funded for four turns. ${fmtMoney(3000000)} of your own. Front +2. Beowulf +2.`;
}

// Hurt a world racer for a few months (the attack on Lüft). Effect: { fn: hurtNpc('luft', 4) } (turns).
export const hurtNpc = (id, turns) => (ctx) => {
  const npc = ctx.game.state.world?.npcs?.[id];
  if (npc) npc.hurtT = ctx.game.state.world.t + turns;
};

// Sideline someone for three years (the sic; PLAN §1, 71 and 77). Effect: { fn: sideline('venus') }.
export const sideline = (id, years = 3) => (ctx) => {
  const s = ctx.game.state;
  const npc = s.world?.npcs?.[id];
  if (npc) npc.out = s.time.year + years;
  const b = ctx.game.bond(id);
  b.met = true;
  b.rivalry = 100;
  s.flags[`sic_${id}`] = true;
  return [`${ctx.game.name(id)} is out for ${years} years.`];
};
