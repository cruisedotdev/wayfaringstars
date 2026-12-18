// Career progression: race rewards, year reviews, aging, inheritance, leaderboard climbing, endings.
import { applyEffects } from './effects.js';
import { evalCond, castIs, bestPlace, raceGoalLabel } from './conditions.js';
import { turnDate } from './calendar.js';
import { standings, worldNewYear, rollingPoints } from './world.js';
import { ordinal, fmtMoney } from './util.js';
import { prizeShare } from './economy.js';
import { num, evalExpr } from './expr.js';
import { noRoofs } from './difficulty.js';

// ───────────────────────── races ─────────────────────────

export function applyRaceResult(game, race, result, tacticLog = []) {
  const s = game.state;
  const cfg = game.content.config;
  const me = result.order.find((r) => r.isPlayer);
  const place = me.place;
  const field = result.order.length;
  const table = cfg.rewards[race.grade];
  const castPlaces = {};
  for (const r of result.order) if (r.cast) castPlaces[r.id] = r.place;
  const rec = {
    abs: s.absTurn, cy: s.time.careerYear, year: s.time.year, turn: s.time.turn, phase: s.time.phase,
    raceId: race.id, name: race.name, grade: race.grade, intl: race.intl, course: race.course, distance: race.distance, surface: race.surface,
    place, field, behindM: me.behindM, cast: castPlaces, overwhelmed: result.overwhelmed,
  };
  s.career.races.push(rec);
  s.career.debuted = true;

  const idx = place - 1;
  const renown = table.renown[idx] ?? (place <= field / 2 ? 20 : 0);
  let prize = table.prize[idx] ?? 0;
  if (race.intl) prize = Math.round(prize * 1.5);
  // The Program keeps most of a student's purse.
  const purse = prize;
  const share = prizeShare(game);
  prize = Math.round((prize * share) / 1000) * 1000;
  let pts = Math.round((table.points[idx] ?? 0) * (race.intl ? cfg.intlPointsMult : 1));
  // After the Program: beating one of the world's top five head to head pays extra, and dents her.
  const scalps = [];
  const W = cfg.world;
  if (W && s.time.phase === 'post' && place <= 3) {
    for (const [id, p] of Object.entries(castPlaces)) {
      const st = game.content.cast[id]?.racer?.star;
      if (!st || p <= place) continue;
      const v = W.scalp[st.rank] || 0;
      scalps.push({ id, v, first: !(s.flags[`scalp_${id}`] > 0) });
      s.flags[`scalp_${id}`] = (s.flags[`scalp_${id}`] || 0) + 1;
      (s.world.dents ||= []).push([s.world.t, id, Math.round(v * W.dentShare)]);
    }
  }
  const scalpPts = scalps.reduce((a, x) => a + x.v, 0);
  pts += scalpPts;
  rec.scalps = scalps.map((x) => x.id);
  rec.newScalps = scalps.filter((x) => x.first).map((x) => x.id);
  if (pts > 0) s.career.pts.push([s.world.t, pts]);

  const eff = { m: { renown, money: prize, energy: -25 } };
  if (rec.newScalps.length && W.firstScalpRoofs) eff.roofs = { all: W.firstScalpRoofs * rec.newScalps.length };
  // Standing: wins put your name about; a graded place helps a little.
  const SC = game.content.config.standing;
  if (SC) {
    const graded = ['G1', 'G2', 'G3'].includes(race.grade);
    const st = place === 1 ? (SC.win[race.grade] ?? SC.win.other) : (graded && place <= 3 ? SC.gradedPlace : 0);
    if (st) eff.m.standing = st;
  }
  if (place === 1) { eff.mood = race.grade === 'G1' ? 2 : 1; eff.m.stress = -15; }
  else if (place <= 3) { eff.m.stress = -3; }
  else { eff.m.stress = ['G1', 'G2', 'G3'].includes(race.grade) && place > 5 ? 10 : 5; if (place > 5) eff.mood = -1; }
  const riv = {};
  for (const [id, p] of Object.entries(castPlaces)) {
    if (castIs(game, id, 'loner')) continue;
    if (p < place) riv[id] = 6;
    else if (Math.abs(p - place) <= 3) riv[id] = 3;
  }
  if (Object.keys(riv).length) eff.rivalry = riv;
  const lines = applyEffects(eff, game.ctx({ lastRace: rec }));
  if (purse && share < 1) lines.push({ text: `Program keeps ${fmtMoney(purse - prize)}`, tone: 'info' });
  if (pts > 0) lines.push({ text: `+${pts} ranking pts`, tone: 'up' });
  for (const x of scalps) lines.push({ text: `Beat ${game.name(x.id)}: +${x.v} pts, and she drops ${Math.round(x.v * W.dentShare)}`, tone: 'up' });
  if (result.emptied && tacticLog.includes('allout') && game.rng.next() < 0.08) {
    lines.push(...applyEffects({ injury: { name: 'Overexertion strain', turns: 2 } }, game.ctx()));
  }
  // Path mechanics hook (e.g. honor/fracture for Lüft).
  if (game.path.hooks?.raceResult) lines.push(...applyEffects(game.path.hooks.raceResult(game, rec, race), game.ctx({ lastRace: rec })));
  game.log(`${race.name}: finished ${ordinal(place)} of ${field}.${prize ? ` ${fmtMoney(prize)}.` : ''}`);
  return { rec, lines, renown, prize, pts };
}

export function yearSummary(game, cy = game.state.time.careerYear) {
  const races = game.state.career.races.filter((r) => r.cy === cy);
  const won = races.filter((r) => r.place === 1);
  return {
    starts: races.length,
    wins: won.length,
    gradedWins: won.filter((r) => ['G1', 'G2', 'G3'].includes(r.grade)).length,
    minorGradedWins: won.filter((r) => r.grade === 'G2' || r.grade === 'G3').length,
    g1Wins: won.filter((r) => r.grade === 'G1').length,
    g1Top3: races.filter((r) => r.grade === 'G1' && r.place <= 3).length,
    races,
  };
}

export function programReview(game) {
  const s = game.state;
  const cfg = game.content.config;
  const rules = cfg.programRules;
  const rule = rules[s.time.programYear] || rules.default;
  const y = yearSummary(game);
  // Canon writes the check as code; a disc as data: items [{ label, ok, race, place, due }] (see
  // programGoal below).
  const items = rule.check ? rule.check(y) : (rule.items || []).map((it, i) => programGoal(game, it, i, y));
  const pass = items.every((i) => i.ok);
  return { year: s.time.programYear, lines: rule.lines, items, pass, summary: y, final: s.time.programYear >= cfg.programYears };
}

// One data goal of the Program year: met when its expression (`ok`, over the year summary: wins,
// gradedWins, minorGradedWins, g1Wins, g1Top3, starts) holds AND, with a `race`, she finished that
// race this year in `place` or better (1, the default: won it). `due` is the turn of the year (0–23)
// it's judged on; without one, Late December. Once its turn has passed the verdict is kept
// (career.goalLocks), so a goal met by its deadline stays met.
export function programGoal(game, it, i, y = yearSummary(game)) {
  const s = game.state;
  const last = game.content.config.turnsPerYear - 1;
  const due = it.due != null && it.due !== '' ? Math.max(0, Math.min(last, Number(it.due))) : last;
  const race = it.race ? game.content.calendar.byId[it.race] : null;
  const place = it.race ? Math.max(1, Number(it.place) || 1) : null;
  const lock = s.career.goalLocks?.[`${s.time.careerYear}.${i}`];
  let ok;
  if (lock != null) ok = lock;
  else {
    const exprOk = it.ok == null || String(it.ok).trim() === '' ? true : !!evalExpr(it.ok, game.ctx({ vars: y }));
    const raceOk = it.race ? bestPlace(y.races, it.race) <= place : true;
    ok = exprOk && raceOk;
  }
  const label = it.label || (it.race ? raceGoalLabel(race?.name || it.race, place) : String(it.ok || 'Goal'));
  return { label, ok, due, dueLabel: due < last ? turnDate(due).label : null, locked: lock != null, index: i };
}

// The data goals due at the end of this turn (before Late December), judged and locked. → the
// judged items ({ label, ok, … }), or [] when none fall due.
export function judgeDueGoals(game) {
  const s = game.state;
  if (s.time.phase !== 'program') return [];
  const rules = game.content.config.programRules;
  const rule = rules[s.time.programYear] || rules.default;
  if (!rule || rule.check) return [];
  const last = game.content.config.turnsPerYear - 1;
  if (s.time.turn >= last) return [];
  const y = yearSummary(game);
  const out = [];
  (rule.items || []).forEach((it, i) => {
    const g = programGoal(game, it, i, y);
    if (g.locked || g.due !== s.time.turn) return;
    (s.career.goalLocks ||= {})[`${s.time.careerYear}.${i}`] = g.ok;
    out.push(g);
  });
  return out;
}

// Turn start: goals not met yet, three turns and one turn before they're due. Every career: the
// Program's goals (canon's and a disc's), a disc's objectives with a deadline, and the path's own
// (path.deadlines(game) → [{ head, away, label }], `away` in turns; König: the house races, the
// committee's minimum, the 90 by June 2006). → lines, e.g. 'GOAL DUE IN 3 TURNS: Break your maiden (Late December).'
export const WARN_AT = [3, 1];
export function goalWarnings(game) {
  const s = game.state;
  const out = [];
  const add = (head, away, label) => {
    if (WARN_AT.includes(away)) out.push(`${head} ${away === 1 ? 'NEXT TURN' : `IN ${away} TURNS`}: ${label}`);
  };
  const last = game.content.config.turnsPerYear - 1;
  if (s.time.phase === 'program' && !game.path.noProgramReview) {
    for (const it of programReview(game).items) {
      if (it.ok || it.locked) continue;
      const due = it.due ?? last;
      add('GOAL DUE', due - s.time.turn, `${it.label} (${turnDate(due).label}).`);
    }
  }
  for (const o of game.path.objectives || []) {
    if (!o.due || o.hidden || s.flags[`objective.${o.id}`] || s.flags[`objective.${o.id}.failed`]) continue;
    add('OBJECTIVE DUE', (o.due.year - s.time.careerYear) * game.content.config.turnsPerYear + o.due.turn - s.time.turn, `${o.label} (${o.dueLabel}).`);
  }
  for (const d of game.path.deadlines?.(game) || []) add(d.head || 'GOAL DUE', d.away, d.label);
  return out;
}

// ───────────────────────── new year / aging ─────────────────────────

export function agingEffects(game) {
  const s = game.state;
  const A = game.content.config.aging;
  const eff = { roofs: {} };
  const step = A.growth.find((g) => s.age <= g.maxAge);
  if (s.age >= A.declineFromAge) eff.roofs.all = -A.declinePerYear;
  // After the Program the roofs mostly rise through the climb itself (marks, rivals, camps).
  else if (s.time.phase === 'post' && game.content.config.world) eff.roofs.all = game.content.config.world.newYearRoofs;
  else if (step) eff.roofs.all = step.roofs;
  return eff.roofs.all ? eff : null;
}

export function rollYear(game) {
  const s = game.state;
  s.time.year += 1;
  s.time.careerYear += 1;
  s.time.turn = 0;
  s.age += 1;
  worldNewYear(game);
  const lines = [];
  const eff = agingEffects(game);
  if (eff) lines.push(...applyEffects(eff, game.ctx()));
  if (eff && eff.roofs.all < 0 && !noRoofs(game)) {
    // past the peak: stats above their ceiling erode
    for (const k of game.content.statIds) {
      if (s.stats[k] > s.roofs[k]) {
        const loss = Math.ceil((s.stats[k] - s.roofs[k]) / 2);
        s.stats[k] -= loss;
        lines.push({ text: `−${loss} ${game.content.statById[k].name} (age)`, tone: 'down' });
      }
    }
  }
  return lines;
}

// ───────────────────────── inheritance ─────────────────────────

export function inheritanceSources(game) {
  const s = game.state;
  const p = game.path;
  if (s.time.phase === 'post' && s.career.hail) {
    if (s.career.hail === 'tracen') return [{ id: game.path.school?.inherit || 'eclipse', strength: 1 }];
    if (s.career.hail === 'house') {
      const h = game.content.houses[s.house];
      return (h?.ancestors || []).map((a) => ({ id: a.id, strength: 0.45 }));
    }
    return [];
  }
  // path.inheritance.sources: canon code (a function), or data: [{ id, when, strength }] where
  // strength is a number or { expr }.
  const src = p.inheritance?.sources;
  if (!src) return [];
  if (typeof src === 'function') return src(game);
  const ctx = game.ctx();
  return src.filter((x) => evalCond(x.when, ctx)).map((x) => ({ id: x.id, strength: num(x.strength ?? 1, ctx) }));
}

export function inheritanceEffects(game, sources) {
  const eff = { stats: {}, roofs: {} };
  const rows = [];
  for (const src of sources) {
    const a = game.content.ancestor(src.id);
    if (!a || src.strength <= 0) continue;
    for (const [stat, stars] of Object.entries(a.factors)) {
      eff.stats[stat] = (eff.stats[stat] || 0) + Math.round(stars * 14 * src.strength);
      eff.roofs[stat] = (eff.roofs[stat] || 0) + Math.round(stars * 18 * src.strength);
    }
    rows.push({ ancestor: a, strength: src.strength });
  }
  return { eff, rows };
}

// ───────────────────────── ranks ─────────────────────────

export function updateRanks(game) {
  const s = game.state;
  const cfg = game.content.config;
  const out = [];
  for (const tier of cfg.tiers) {
    const rows = standings(game, tier.id);
    const me = rows.find((r) => r.player);
    s.career.rank[tier.id] = me.rank;
    s.career.peak[tier.id] = Math.min(s.career.peak[tier.id] ?? 9999, me.rank);
  }
  s.career.points = rollingPoints(s.career.pts, s.world.t, cfg.rollingWindow);
  // The world-rank trail (once a month) for the finale, and first-time marks on the way up.
  const wr = s.career.rank.world;
  if (wr && s.time.turn % 2 === 1) {
    const hist = (s.career.rankHist ||= []);
    if (!hist.length || hist[hist.length - 1][0] !== s.absTurn) hist.push([s.absTurn, wr, s.time.year, s.time.turn]);
    if (hist.length > 400) hist.splice(0, hist.length - 400);
  }
  if (wr && s.time.phase === 'post' && cfg.world) {
    const done = (s.career.marks ||= []);
    for (const m of cfg.world.marks) {
      if (wr <= m && !done.includes(m)) { done.push(m); out.push({ mark: m }); }
    }
  }
  // Tier climbing: top N of your current tier opens the next one.
  while (s.career.tier < cfg.tiers.length - 1) {
    const cur = cfg.tiers[s.career.tier];
    if ((s.career.rank[cur.id] ?? 9999) <= cfg.unlockRank && s.career.points > 0) {
      s.career.tier += 1;
      const next = cfg.tiers[s.career.tier];
      out.push({ from: cur, to: next });
      game.notice(`ASCENSION: top ${cfg.unlockRank} in ${cur.name}. You now count in the ${next.name} rankings.`, 'big');
    } else break;
  }
  // World No.1 counts after the Program: that's the goal of the post-stage, and it ends the game.
  if (s.career.rank.world === 1 && !s.flags.worldNo1 && s.time.phase === 'post') {
    s.flags.worldNo1 = true;
    s.flags.worldNo1At = game.dateShort();
    game.notice('WORLD No.1: nobody is ranked above you.', 'big');
    out.push({ summit: true });
  }
  return out;
}

// ───────────────────────── endings ─────────────────────────

export function resolveEnding(game) {
  const s = game.state;
  if (s.pendingEnding) return s.pendingEnding;
  const ctx = game.ctx();
  const list = (game.path.endings || []).slice().sort((a, b) => (b.priority || 0) - (a.priority || 0));
  for (const e of list) if (!e.when || evalCond(e.when, ctx)) return e.id;
  return 'generic.end';
}

export function careerSummary(game) {
  const s = game.state;
  const races = s.career.races;
  const wins = races.filter((r) => r.place === 1);
  const byGrade = (g) => wins.filter((r) => r.grade === g).length;
  const top = s.world ? standings(game, 'world').slice(0, 6) : [];
  const stars = Object.entries(game.content.cast).filter(([, c]) => c.racer?.star).map(([id, c]) => ({
    id, name: c.name, color: c.color, rank: c.racer.star.rank,
    beaten: s.flags[`scalp_${id}`] || 0,
    lost: races.filter((r) => r.cast?.[id] != null && r.cast[id] < r.place).length,
  })).sort((a, b) => a.rank - b.rank);
  return {
    summit: !!s.flags.worldNo1,
    summitAt: s.flags.worldNo1At || null,
    rankHist: (s.career.rankHist || []).slice(),
    top: top.map((r) => ({ rank: r.rank, name: r.name, pts: r.pts, player: !!r.player, id: r.id, star: r.star })),
    stars,
    startStats: s.career.startStats || game.path.start?.stats || null,
    firstG1: wins.find((r) => r.grade === 'G1') || null,
    intlWins: wins.filter((r) => r.intl).length,
    name: s.name,
    years: s.time.careerYear,
    starts: races.length,
    wins: wins.length,
    g1: byGrade('G1'), g2: byGrade('G2'), g3: byGrade('G3'),
    bigWins: wins.filter((r) => r.grade === 'G1').map((r) => `${r.name} (${r.year})`),
    peak: s.career.peak,
    money: s.m.money,
    renown: s.m.renown,
    hail: s.career.hail,
    ...(s.career.hailName ? { hailName: s.career.hailName } : {}),
    status: s.career.status,
    stats: { ...s.stats },
    bonds: Object.entries(s.bonds).filter(([, b]) => b.met).map(([id, b]) => ({ id, name: game.name(id), ...b })),
  };
}
