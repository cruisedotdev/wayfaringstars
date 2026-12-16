// Phase-by-phase race simulator. Five segments (break, early, middle, final corner, stretch);
// before each one the player picks a tactic, then the field runs that segment tick by tick.
import { SeededRNG } from './rng.js';
import { checkChance, hasTrait } from './conditions.js';
import { marginText, clamp } from './util.js';
import { scoreStats, oddsFor } from './world.js';

export const SEGMENTS = [
  { id: 'gate', name: 'THE BREAK', end: 0.06 },
  { id: 'early', name: 'EARLY POSITIONING', end: 0.3 },
  { id: 'middle', name: 'MIDDLE STAGE', end: 0.62 },
  { id: 'corner', name: 'FINAL CORNER', end: 0.8 },
  { id: 'spurt', name: 'THE STRETCH', end: 1.0 },
];

const WEIGHTS = {
  gate: { speed: 0.3, strength: 0.35, intelligence: 0.35 },
  early: { speed: 0.45, strength: 0.25, intelligence: 0.15, willpower: 0.05, stamina: 0.1 },
  middle: { speed: 0.35, stamina: 0.3, intelligence: 0.15, willpower: 0.1, strength: 0.1 },
  corner: { speed: 0.3, strength: 0.3, intelligence: 0.25, willpower: 0.15 },
  spurt: { speed: 0.5, strength: 0.25, willpower: 0.25 },
};
// Net displacement over a race is ~0 for every style; the trade-offs come from stamina drain,
// blocking risk in the corner and how much spurt a full tank buys you.
const STYLE_V = {
  front: { gate: 0.3, early: 0.3, middle: 0.05, corner: -0.1, spurt: -0.38 },
  stalker: { gate: 0.15, early: 0.15, middle: 0.02, corner: 0.05, spurt: -0.3 },
  closer: { gate: -0.05, early: -0.15, middle: -0.03, corner: 0.1, spurt: 0.16 },
  deep: { gate: -0.15, early: -0.26, middle: -0.06, corner: 0.15, spurt: 0.37 },
};
const STYLE_DRAIN = {
  front: { early: 1.12, middle: 1.08 },
  stalker: { early: 1.03, middle: 1.02 },
  closer: { early: 0.95, middle: 0.95 },
  deep: { early: 0.9, middle: 0.9 },
};
const SEG_NOISE = { gate: 0.9, early: 0.35, middle: 0.2, corner: 0.5, spurt: 1.0 };
// ── tuning ── (see tools/calibrate.mjs)
export const TUNE = {
  drainPerM: 0.44,       // stamina used per metre at normal pace
  statSpeed: 1.2,        // m/s per 1000 points of weighted stats
  spurtDrain: 1.3,       // drain multiplier while spurting
  spurtK: 0.8,           // m/s of extra spurt speed when HP is double what the finish needs
  fade: 1.0,             // m/s lost when empty (reduced by willpower)
  hpBase: 200, hpPerSta: 1.2, hpDistExp: 0.6,
  form: 0.08,            // race-day form, m/s (sd)
};
const DRAIN_PER_M = TUNE.drainPerM;

// Tactic catalogue. `v` = m/s modifier, `drain` = stamina multiplier.
export const TACTICS = {
  gate: [
    { id: 'focus', label: 'Break Focus', desc: 'Less bad start chance.', check: 'intelligence' },
    { id: 'snap', label: 'Snap Start', desc: 'Quicker start. Chance to fail.', v: 0.12, drain: 1.05, minStat: { speed: 500 } },
    { id: 'explode', label: 'Break hard', desc: 'Spend stamina for an early lead.', v: 0.2, drain: 1.2 },
    { id: 'settle', label: 'Let them go', desc: 'Start easy and save stamina.', v: -0.2, drain: 0.85 },
  ],
  early: [
    { id: 'lead', label: 'Take the lead', desc: 'Go to the front. Costs stamina, more if others fight for it.', v: 0.25, drain: 1.25 },
    { id: 'stalk', label: 'Track the leaders', desc: 'Sit just behind the leaders.', v: 0.08, drain: 1.05 },
    { id: 'settle', label: 'Settle in the pack', desc: 'Pack in with most of the other runners.', v: 0, drain: 0.95 },
    { id: 'save', label: 'Drop back', desc: 'Lose some length, but spend less stamina.', v: -0.18, drain: 0.82 },
    { id: 'intimidate', label: 'Intimidate the field', desc: 'Slow and tire up to two nearby runners (CHA + WIL vs their WIL).', v: 0, drain: 1.08, intimidate: true },
    { id: 'read', label: 'Read the pace', desc: 'Lose some length, but spend less stamina.', v: 0, drain: 1, read: true, minStat: { intelligence: 500 } },
  ],
  middle: [
    { id: 'hold', label: 'Hold the pace', desc: 'Stay where you are.', v: 0, drain: 1 },
    { id: 'press', label: 'Press the pace', desc: 'Speed up, and the runners just ahead tire faster. Costs stamina.', v: 0.2, drain: 1.3, press: true },
    { id: 'slip', label: 'Slipstream', desc: 'Gain speed if there is a runner ahead of you.', v: 0.05, drain: 0.8, needsCover: true },
    { id: 'conserve', label: 'Conserve', desc: 'Ease off and save stamina for the final push.', v: -0.15, drain: 0.75 },
    { id: 'intimidate', label: 'Intimidate the field', desc: 'Slow and tire up to two nearby runners (CHA + WIL vs their WIL).', v: 0, drain: 1.08, intimidate: true },
    { id: 'read', label: 'Read the pace', desc: 'Lose some length, but save some stamina.', v: 0, drain: 1, read: true, minStat: { intelligence: 500 } },
    { id: 'secondwind', label: 'Second wind', desc: 'Attempt to regain some stamina.', v: -0.05, drain: 0.7, secondWind: true, minStat: { stamina: 500 } },
  ],
  corner: [
    { id: 'wide', label: 'Swing wide', desc: 'Lose ground, but nobody can box you in.', v: -0.35, drain: 1, noBlock: true },
    { id: 'gap', label: 'Thread the gap', desc: 'Gamble to gain extra length.', check: 'intelligence' },
    { id: 'hold', label: 'Hold your line', desc: 'Stay put and hope you can break out of the pack.', v: 0, drain: 1 },
    { id: 'early', label: 'Go now', desc: 'Start the spurt before the turn ends. High stamina cost.', v: 0.3, drain: 1.5 },
    { id: 'force', label: 'Force a lane', desc: 'With high power, force yourself out of the crowd.', v: -0.05, drain: 1.15, noBlock: true, minStat: { strength: 500 } },
    { id: 'barge', label: 'Go through them', desc: 'Somebody’s going to get hurt and you don’t care who.', v: 0.3, drain: 1.15, noBlock: true, needTrait: 'numb', reckless: true,
      cruel: { label: 'Break them', desc: 'Put somebody into the rail. They’re in your way, and you’ve done worse to your own blood.' } },
  ],
  spurt: [
    { id: 'allout', label: 'All out', desc: 'Full spurt. Uses whatever stamina you have left.', v: 0.3, drain: 1.6 },
    { id: 'measured', label: 'Measured drive', desc: 'Half spurt. Uses less stamina than All out.', v: 0.15, drain: 1.25 },
    { id: 'grit', label: 'Dig deep', desc: 'If your stamina runs out, keep going on willpower (WIL check).', check: 'willpower', v: 0.1, drain: 1.25 },
    { id: 'redline', label: 'Past the redline', desc: 'Everything you have and then some.', v: 0.45, drain: 1.9, needTrait: 'numb', reckless: true,
      cruel: { label: 'Spend the body', desc: 'Run your legs until they give out. They’re yours to waste.' } },
  ],
};

function traitMods(game, traitIds) {
  const m = { noiseSensitivity: 0, noiseImmune: false, intimidateImmune: false, noiseAura: 0, intimidate: 0, awareness: 0, bigStage: 0 };
  for (const t of traitIds) {
    const r = game.content.traits[t]?.race;
    if (!r) continue;
    for (const [k, v] of Object.entries(r)) {
      if (typeof v === 'boolean') m[k] = m[k] || v;
      else m[k] += v;
    }
  }
  return m;
}

export class RaceSim {
  // field: runner objects from world.runnerFromNpc (+ the player built by the flow)
  constructor(game, race, field, seedKey) {
    this.game = game;
    this.race = race;
    this.rng = new SeededRNG(seedKey);
    this.seg = 0;
    this.t = 0;
    this.done = false;
    this.lines = [];
    this.history = [];
    const adapt = game.state.m.adaptation ?? 0;
    this.runners = field.map((r, i) => {
      const mods = traitMods(game, r.traits || []);
      if (r.isPlayer) mods.noiseSensitivity *= (1 - (adapt / 100) * 0.85) * (r.noiseMult ?? 1);
      const APT = game.content.apt;
      const aptMult = (APT[r.apt[race.surface]] ?? 0.8) * (APT[r.apt[race.distCat]] ?? 0.8);
      const staApt = APT[r.apt[race.distCat]] ?? 0.8;
      const hpMax = (TUNE.hpBase + r.stats.stamina * TUNE.hpPerSta) * staApt * Math.pow(race.distance / 1600, TUNE.hpDistExp);
      return {
        ...r, gate: i + 1, mods, aptMult, hp: hpMax, hpMax, pos: 0, v: 0, finished: false, finishT: null,
        intim: 0, noise: 0, blocked: false, gritOk: false, tactic: null, wasLeader: false, faded: false,
        form: this.rng.normal(0, TUNE.form), // race-day form, m/s
      };
    });
    this.player = this.runners.find((r) => r.isPlayer) || null;
    this.odds = oddsFor(game, race, this.runners);
  }

  get segment() { return SEGMENTS[this.seg]; }

  paddock() {
    const ranked = this.odds.slice().sort((a, b) => a.odds - b.odds);
    return this.runners.map((r) => ({
      id: r.id, gate: r.gate, name: r.name, style: r.style, house: r.house, cast: r.cast, isPlayer: !!r.isPlayer, color: r.color,
      odds: this.odds.find((o) => o.id === r.id).odds,
      fav: ranked.findIndex((o) => o.id === r.id) + 1,
    }));
  }

  // Options for the player's next decision, with success odds where a check is involved.
  options() {
    const segId = this.segment.id;
    const p = this.player;
    // Reckless tactics (needTrait) only exist for a player who has stopped caring. A tyrant gets
    // the same moves, said the way she means them (`cruel`).
    const cruel = (p.traits || []).some((t) => this.game.content.traits?.[t]?.cruelTactics);
    return TACTICS[segId].filter((t) => !t.needTrait || hasTrait(this.game, t.needTrait, p.traits || [])).map((t) => {
      const words = cruel && t.cruel ? t.cruel : t;
      const o = { id: t.id, label: words.label, desc: words.desc, reckless: !!t.reckless };
      if (t.minStat) {
        const miss = Object.entries(t.minStat).find(([k, v]) => (p.baseStats || p.stats)[k] < v);
        if (miss) { o.locked = true; o.reason = `${miss[0][0].toUpperCase()}${miss[0].slice(1)} ${miss[1]}+`; return o; }
      }
      if (t.check === 'intelligence' && segId === 'gate') o.odds = checkChance(p.stats.intelligence, 320);
      if (t.check === 'intelligence' && segId === 'corner') o.odds = clamp(checkChance(p.stats.intelligence * (1 + p.mods.awareness), 480, 110), 0.05, 0.95);
      if (t.check === 'willpower') o.odds = checkChance(p.stats.willpower, 450, 90);
      if (t.intimidate) {
        const near = this.nearby(p, 6).filter((r) => !r.mods.intimidateImmune);
        if (!near.length) { o.locked = true; o.reason = 'Nobody close enough'; }
        else o.odds = this.intimidateChance(p, near[0]);
      }
      if (t.needsCover && !this.coverFor(p)) { o.locked = true; o.reason = 'No one just ahead'; }
      return o;
    });
  }

  nearby(r, metres) {
    return this.runners.filter((x) => x !== r && !x.finished && Math.abs(x.pos - r.pos) <= metres);
  }

  coverFor(r) {
    return this.runners.find((x) => x !== r && x.pos - r.pos > 0.5 && x.pos - r.pos < 4);
  }

  intimidateChance(r, target) {
    return checkChance(((r.stats.charisma + r.stats.willpower) / 2) * (1 + r.mods.intimidate), target.stats.willpower, 80);
  }

  aiTactic(r) {
    const segId = this.segment.id;
    const rng = this.rng;
    const hpRatio = r.hp / r.hpMax;
    const doctrine = r.mods.intimidate >= 0.2;
    switch (segId) {
      case 'gate': return r.style === 'front' ? 'explode' : r.style === 'deep' ? 'settle' : 'focus';
      case 'early':
        if (doctrine && rng.next() < 0.5 && this.nearby(r, 6).length) return 'intimidate';
        return { front: 'lead', stalker: 'stalk', closer: 'settle', deep: 'save' }[r.style];
      case 'middle': {
        const progress = r.pos / this.race.distance;
        if (hpRatio < 1 - progress * 1.15) return 'conserve';
        if (doctrine && rng.next() < 0.4 && this.nearby(r, 6).length) return 'intimidate';
        if (r.style === 'front') return rng.next() < 0.3 ? 'press' : 'hold';
        if (this.coverFor(r) && rng.next() < 0.35) return 'slip';
        return 'hold';
      }
      case 'corner':
        if (r.style === 'closer' || r.style === 'deep') return r.stats.intelligence > 520 && rng.next() < 0.6 ? 'gap' : 'wide';
        return hpRatio > 0.5 && rng.next() < 0.25 ? 'early' : 'hold';
      default:
        return r.hp > 0 ? 'allout' : 'grit';
    }
  }

  // Run the current segment with the player's chosen tactic. Returns commentary lines.
  step(playerTacticId) {
    const head = this.stepStart(playerTacticId);
    return head.concat(this.stepFinish());
  }

  // Segment start: tactics and the segment-start resolutions. A noise hit on the player is held in
  // `pendingNoise` ({ eff, caption }) so the flow can run a quicktime event before stepFinish.
  stepStart(playerTacticId) {
    const seg = this.segment;
    const segId = seg.id;
    const out = (this._out = []);
    const say = (this._say = (text, style = 'call') => out.push({ text, style }));
    this.pendingNoise = null;

    // 1. pick tactics
    for (const r of this.runners) {
      if (r.finished) continue;
      r.tactic = r.isPlayer ? (playerTacticId || 'hold') : this.aiTactic(r);
      r.tdef = TACTICS[segId].find((t) => t.id === r.tactic) || {};
      r.blocked = false;
      r.intim = Math.max(0, r.intim - 1);
      r.noise = 0;
      r.segV = (r.tdef.v || 0) + this.rng.normal(0, 0.05);
      r.segDrain = r.tdef.drain || 1;
    }

    // 2. segment-start resolutions
    if (segId === 'gate') this.resolveGate(say);
    for (const r of this.runners) if (r.tdef.intimidate) this.resolveIntimidate(r, say);
    for (const r of this.runners) if (r.tdef.press) this.resolvePress(r);
    if (segId === 'early') this.paceDuel(say);
    for (const r of this.runners) if (r.tdef.read) this.resolveRead(r, say);
    for (const r of this.runners) if (r.tdef.secondWind) r.hp = Math.min(r.hpMax, r.hp + r.hpMax * 0.03);
    if (segId === 'corner') this.resolveCorner(say);
    if (segId === 'spurt') for (const r of this.runners) if (r.tdef.check === 'willpower' && r.hp < r.hpMax * 0.15) {
      r.gritOk = this.rng.next() < checkChance(r.stats.willpower, 450, 90);
      if (r.isPlayer) say(r.gritOk ? 'You somehow find more energy.' : 'You reach for more and there isn’t any.', 'you');
    }
    this.resolveNoise(segId, say);
    return out.slice();
  }

  // The rest of the segment. `scale` sizes the player's held noise hit (the quicktime result:
  // 0 shrugs it off, 1 is the old full hit); any hit at all counts as overwhelmed for the
  // post-race adaptation. `shown` means the event already showed its caption.
  stepFinish(scale = 1, shown = false) {
    const seg = this.segment;
    const segId = seg.id;
    const out = this._out;
    const say = this._say;
    const from = out.length;
    const p = this.player;
    const pn = this.pendingNoise;
    this.pendingNoise = null;
    if (pn) {
      if (!shown) say(pn.caption, 'noise');
      const eff = pn.eff * scale;
      if (eff > 0) {
        p.noise = eff;
        p.segV -= 0.12 * eff;
        p.segDrain *= 1 + 0.08 * eff;
        p.overwhelmed = (p.overwhelmed || 0) + 1;
      }
    }

    // 3. run ticks until the leader passes the segment end
    const endM = seg.end * this.race.distance;
    const leaderBefore = this.leader();
    let guard = 0;
    while (guard++ < 400) {
      const lead = this.leader();
      if (seg.end < 1 && lead.pos >= endM) break;
      if (seg.end >= 1 && this.runners.every((r) => r.finished)) break;
      this.tick(segId);
    }

    // 4. commentary
    this.commentary(segId, leaderBefore, say);
    this.history.push({ seg: segId, order: this.order().map((r) => r.id) });
    this.seg += 1;
    if (this.seg >= SEGMENTS.length) this.done = true;
    this.lines.push(...out);
    return out.slice(from);
  }

  resolveGate(say) {
    const rng = this.rng;
    for (const r of this.runners) {
      const bad = 0.1 * (1 - r.stats.intelligence / 1000) * (r.tactic === 'focus' ? 0.5 : r.tactic === 'snap' ? 0.4 : 1) * (r.tactic === 'explode' && r.stats.intelligence < 400 ? 1.6 : 1);
      let jump = ((r.stats.intelligence * 0.5 + r.stats.speed * 0.2 + r.stats.strength * 0.3) / 1000) * 4 + rng.normal(0, 0.8);
      if (r.tactic === 'focus' && rng.next() < checkChance(r.stats.intelligence, 320)) jump += 1.5;
      if (r.tactic === 'snap') jump += 1.9;
      if (r.tactic === 'explode') jump += 1.5;
      if (r.tactic === 'settle') { jump -= 2; r.hp = Math.min(r.hpMax * 1.04, r.hp + r.hpMax * 0.04); }
      if (rng.next() < bad) {
        jump -= 5;
        if (r.isPlayer) say('The gates crash open and you’re half a second late. Bad start.', 'you');
        else if (r.cast) say(`Yuki: Oh no! ${r.name} misses the break! That’s going to cost her, Itsuki-san!`);
      }
      r.pos = Math.max(0, jump);
    }
  }

  resolveIntimidate(r, say) {
    const near = this.nearby(r, 6).filter((x) => !x.mods.intimidateImmune).sort((a, b) => Math.abs(a.pos - r.pos) - Math.abs(b.pos - r.pos)).slice(0, 2);
    for (const target of near) {
      if (this.rng.next() < this.intimidateChance(r, target)) {
        target.intim = Math.min(3, target.intim + 1 + (r.mods.intimidate >= 0.2 ? 1 : 0));
        if (r.isPlayer) say(`You let ${target.name} feel you there. She flinches.`, 'you');
        else if (target.isPlayer) say(`${r.name} looks you right in the eyes, and holds it. Scary.`, 'you');
      } else if (r.isPlayer) {
        say(`${target.name} doesn’t give you an inch.`, 'dim');
      }
    }
  }

  // Read the pace: if the front is cooking itself, sit off it cheaply; if it's slow, move up for free.
  resolveRead(r, say) {
    const leaders = this.runners.filter((x) => x.tactic === 'lead' || x.tactic === 'press');
    if (leaders.length >= 2) { r.segV += 0; r.segDrain *= 0.84; if (r.isPlayer) say('The front is burning itself up. You sit off it and let them.', 'you'); }
    else { r.segV += 0.07; r.segDrain *= 0.93; if (r.isPlayer) say('The pace is soft. You ease forward into the space it leaves.', 'you'); }
  }

  resolvePress(r) {
    for (const x of this.runners) if (x !== r && x.pos > r.pos && x.pos - r.pos < 5) x.segDrain *= 1.1;
  }

  paceDuel(say) {
    const fronts = this.runners.filter((r) => r.tactic === 'lead');
    if (fronts.length >= 2) {
      for (const r of fronts) r.segDrain *= 1.1;
      say(`Yuki: ${fronts.length} runners fighting over the lead already! The pace is getting hot, Itsuki-san, hot!`);
    }
  }

  resolveCorner(say) {
    const order = this.order();
    for (const r of this.runners) {
      if (r.finished || r.tdef.noBlock) continue;
      const idx = order.indexOf(r);
      if (idx < 2) continue;
      const ahead = this.runners.filter((x) => x !== r && x.pos - r.pos >= 0 && x.pos - r.pos < 3).length;
      if (r.tactic === 'gap') {
        const ok = this.rng.next() < clamp(checkChance(r.stats.intelligence * (1 + r.mods.awareness), 480, 110), 0.05, 0.95);
        if (ok) { r.segV += 0.25; if (r.isPlayer) say('A gap opens on the rail. You’re through it before it closes.', 'you'); }
        else { r.blocked = true; r.segV -= 0.7; if (r.isPlayer) say('The gap slams shut. You’re boxed in.', 'you'); else if (r.cast) say(`Itsuki-san: ${r.name} is boxed in on the rail! There’s nowhere for her to go, Yuki, nowhere at all!`); }
        continue;
      }
      if (ahead < 2) continue;
      const base = (r.style === 'closer' || r.style === 'deep') ? 0.35 : 0.2;
      const chance = base * (1 - r.stats.intelligence / 1200) * (1 - r.mods.awareness);
      if (this.rng.next() < chance) {
        r.blocked = true;
        r.segV -= 0.6;
        if (r.isPlayer) say('Runners close in on every side and you have nowhere to go.', 'you');
        else if (r.cast) say(`Yuki: ${r.name} has nowhere to run! She’s walled in on every side!`);
      }
    }
  }

  resolveNoise(segId, say) {
    const race = this.race;
    for (const r of this.runners) {
      if (r.finished || r.mods.noiseImmune || r.mods.noiseSensitivity <= 0) continue;
      let exposure = race.noise * SEG_NOISE[segId];
      const loud = this.nearby(r, 5).filter((x) => x.mods.noiseAura > 0);
      for (const x of loud) exposure += x.mods.noiseAura;
      const eff = exposure * r.mods.noiseSensitivity;
      const p = Math.min(0.85, eff * 0.22);
      if (this.rng.next() < p) {
        if (r.isPlayer) {
          const boots = loud.find((x) => x.mods.noiseAura >= 1);
          const pool = boots ? BOOT_LINES.map((f) => f(boots.name)) : NOISE_LINES[segId];
          this.pendingNoise = { eff, caption: pool[Math.floor(this.rng.next() * pool.length)] };
          continue;
        }
        r.noise = eff;
        r.segV -= 0.12 * eff;
        r.segDrain *= 1 + 0.08 * eff;
      }
    }
  }

  tick(segId) {
    const dt = 1;
    const race = this.race;
    const remainingFor = (r) => race.distance - r.pos;
    for (const r of this.runners) {
      if (r.finished) continue;
      const w = WEIGHTS[segId];
      let S = 0;
      for (const k in w) S += w[k] * r.stats[k];
      S = (S / 1000) * r.aptMult;
      const base = 17.6 - 0.0006 * race.distance;
      let v = base + TUNE.statSpeed * S + (STYLE_V[r.style]?.[segId] ?? 0) + r.segV + r.form;
      if (r.isPlayer) v += 0.04 * (this.game.state.m.mood || 0);
      if (race.grade === 'G1') v += r.mods.bigStage * 16;
      v -= 0.08 * r.intim;
      v += this.rng.normal(0, 0.12);
      let drain = DRAIN_PER_M * r.segDrain * (STYLE_DRAIN[r.style]?.[segId] ?? 1) * (1 + 0.05 * r.intim) * (1 - r.stats.willpower / 5000);
      if (segId === 'spurt' || r.tactic === 'early') {
        drain *= TUNE.spurtDrain;
        // Spare stamina becomes finishing speed: full bonus at twice what the finish needs.
        const need = Math.max(1, remainingFor(r) * DRAIN_PER_M * TUNE.spurtDrain);
        if (r.hp > 0) v += TUNE.spurtK * clamp((r.hp - need) / need, 0, 1);
      }
      if (r.hp <= 0) {
        let fade = TUNE.fade * (1 - r.stats.willpower / 1600);
        if (r.gritOk) fade *= 0.4;
        v -= Math.max(0.15, fade);
        if (!r.faded) r.faded = true;
      }
      v = Math.max(8, v);
      const prev = r.pos;
      r.pos += v * dt;
      r.hp = Math.max(0, r.hp - drain * v * dt);
      r.v = v;
      if (r.pos >= race.distance) {
        r.finished = true;
        r.finishT = this.t + (race.distance - prev) / v;
        r.pos = race.distance;
      }
    }
    this.t += dt;
  }

  leader() {
    return this.order()[0];
  }

  order() {
    return this.runners.slice().sort((a, b) => {
      if (a.finished && b.finished) return a.finishT - b.finishT;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.pos - a.pos;
    });
  }

  commentary(segId, leaderBefore, say) {
    const order = this.order();
    const lead = order[0];
    const p = this.player;
    const pIdx = p ? order.indexOf(p) : -1;
    const gapToLead = p ? (lead.finished && p.finished ? (p.finishT - lead.finishT) * lead.v : lead.pos - p.pos) : 0;
    if (segId === 'gate') {
      say(`Itsuki-san: And they’re off! ${lead.name} breaks best and goes straight to the front!`);
    } else if (segId === 'early' || segId === 'middle') {
      const second = order[1];
      say(segId === 'early'
        ? `Yuki: The field settles, with ${lead.name} in front and ${second.name} right at her shoulder!`
        : `Itsuki-san: Down the back straight, and ${lead.name} ${lead !== leaderBefore ? 'has taken over in front' : 'is still in front'}, with ${second.name} tracking her every step. Truly, Yuki, a race!`);
      for (const r of order.slice(0, 8)) if (r.cast && r !== lead && r !== second && !r.isPlayer) { say(`Yuki: And don’t forget ${r.name}, sitting ${ordinalWord(order.indexOf(r) + 1)}!`, 'dim'); break; }
      const fader = this.runners.find((r) => r.faded && !r.fadeCalled && !r.isPlayer && order.indexOf(r) < 6);
      if (fader) { fader.fadeCalled = true; say(`Itsuki-san: Oh dear, ${fader.name} is already struggling, she’s dropping back, and it’s so early, Yuki!`); }
    } else if (segId === 'corner') {
      say(`Yuki: Into the final corner, and ${lead.name} ${lead !== leaderBefore ? 'has taken the lead' : 'still leads'}! Here they come!`);
      const mover = order.slice(0, 5).find((r) => r.tactic === 'early' && !r.isPlayer);
      if (mover) say(`Itsuki-san: ${mover.name} has gone for home already! Is that bravery or a mistake, Yuki? I truly can’t tell!`);
    }
    if (p && segId !== 'spurt') {
      const hp = p.hp / p.hpMax;
      const hpWord = hp > 0.7 ? 'Your legs feel fresh.' : hp > 0.4 ? 'Your breathing is steady.' : hp > 0.15 ? 'Your legs are starting to burn.' : hp > 0 ? 'There’s almost nothing left.' : 'Your stamina is gone.';
      say(`You’re ${ordinalWord(pIdx + 1)}, ${gapToLead < 1 ? 'right there' : `${(gapToLead / 2.4).toFixed(1)} lengths off the lead`}. ${hpWord}`, 'you');
    }
    if (segId === 'spurt') {
      const res = this.result();
      const w = res.order[0];
      const s2 = res.order[1];
      if (res.order[1].marginM < 0.3) say(`Yuki: They hit the line together! PHOTO FINISH!`);
      say(`Itsuki-san: ${w.name.toUpperCase()} WINS${s2 ? ` by ${marginText(s2.marginM)} from ${s2.name}` : ''}! Oh, my heart, Yuki!`);
      if (p) {
        const me = res.order.find((x) => x.isPlayer);
        if (me.place === 1) say('You crossed the line first. The sound arrives a second later.', 'you');
        else say(`You finish ${ordinalWord(me.place)}, ${marginText(me.behindM)} behind the winner.`, 'you');
      }
    }
  }

  view() {
    const order = this.order();
    const lead = order[0];
    const leadPos = lead.pos;
    return {
      race: this.race,
      segIndex: this.seg,
      segment: SEGMENTS[Math.min(this.seg, SEGMENTS.length - 1)],
      nextSegment: SEGMENTS[this.seg] || null,
      done: this.done,
      distance: this.race.distance,
      leadPos,
      runners: order.map((r, i) => ({
        id: r.id, name: r.name, place: i + 1, gapM: r.finished && lead.finished ? (r.finishT - lead.finishT) * (lead.v || 16) : leadPos - r.pos,
        pos: r.pos, isPlayer: !!r.isPlayer, cast: r.cast, color: r.color, style: r.style,
        hp: r.isPlayer ? r.hp / r.hpMax : null,
        status: [r.blocked && 'BOXED IN', r.intim > 0 && 'RATTLED', r.noise > 0 && 'OVERWHELMED', r.hp <= 0 && 'EMPTY'].filter(Boolean),
      })),
    };
  }

  result() {
    const order = this.order();
    const win = order[0];
    const vRef = win.v || 16;
    return {
      order: order.map((r, i) => {
        const behind = r.finishT != null && win.finishT != null ? (r.finishT - win.finishT) * vRef : (win.pos - r.pos);
        const prev = order[i - 1];
        const margin = i === 0 ? 0 : (r.finishT != null && prev.finishT != null ? (r.finishT - prev.finishT) * vRef : prev.pos - r.pos);
        return { id: r.id, name: r.name, place: i + 1, behindM: behind, marginM: margin, isPlayer: !!r.isPlayer, cast: r.cast, time: r.finishT, gapM: behind };
      }),
      overwhelmed: this.player?.overwhelmed || 0,
      emptied: this.player ? this.player.hp <= 0 : false,
    };
  }

  expectedScore(r) {
    return scoreStats(this.game, r.stats, r.apt, this.race.distCat, this.race.surface);
  }
}

// What reaches a hyperacusic runner when the noise gets in: the caption over the quicktime wave,
// or a commentary line when the hit resolves on its own.
const NOISE_LINES = {
  gate: ['The gates crash open right beside your head.', 'The latch on your gate goes off like a gunshot.', 'Every gate on the line bangs open at once.'],
  early: ['Spikes hammer the ground on both sides of you.', 'The runner behind you lands every stride right at your heels.'],
  middle: ['The girl beside you is breathing hard, right at your ear.', 'The running rail rattles as the field brushes along it.'],
  corner: ['The stands get louder as you come around the turn.', 'The grandstand comes into view, and the roar with it.'],
  spurt: ['The whole stand is on its feet and screaming.', 'The crowd noise comes down on you in the straight.'],
};
const BOOT_LINES = [
  (n) => `${n}’s boots ring on the turf beside you.`,
  (n) => `${n}’s boots clang right next to your ear.`,
];

function ordinalWord(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
