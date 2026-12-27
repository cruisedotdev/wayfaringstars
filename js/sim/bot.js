// The heuristic bot player, shared by tools/sim.mjs (balance readout), tools/golden.mjs (canon
// regression harness), tools/disc.mjs and the editor's simulate worker (js/sim/sim.js).
// Options: { verbose, random, strong, noqte } (see tools/sim.mjs for what each does).
import { scoreStats, fieldFor, runnerFromNpc } from '../engine/world.js';
import { qteOn, qteWindow } from '../engine/qte.js';
import { ChessPuzzle } from '../engine/chess.js';

const DRINKY = /drink|bottle|mouthful|\bcan\b|beer|sake|schnapps|whisk|pour|swig|glass|coins|bet|ticket|stake/i;

export class BotIO {
  constructor(game, rnd, opts = {}) {
    this.o = { verbose: false, random: false, strong: false, noqte: false, ...opts };
    this.g = game;
    this.rnd = rnd;
    this.stats = { races: 0, wins: 0, yearSnapshots: [], reviews: [], events: {}, choices: 0, lastRaceTurn: -9, evenings: {}, invites: 0, recaps: 0, free: 0, late: 0, maxDebt: 0, maxStress: 0, breaking: 0 };
    this.freeTurn = -1; this.freeCount = 0;
    // König's career has a committee to keep (paths/zugzwang_konig); Lüft's bot is unchanged.
    this.konig = game.path.id === 'zugzwang_konig';
    // Agnes Khan's: a goddess to keep to, a rival to push, Eejee to listen to (paths/agnes_khan).
    this.khan = game.path.id === 'agnes_khan';
  }
  r() { return this.rnd(); }
  async sceneStart(m) {
    this.stats.events[m.id] = (this.stats.events[m.id] || 0) + 1;
    if (m.id === 'luft.adapt.2') this.stats.adaptedAt = this.g.dateShort();
    if (this.o.verbose && m.kind !== 'action') console.log(`  [scene] ${m.title}`);
  }
  // A player at a noise quicktime event: a few looks at the wave and the quietest of them, and now
  // and then the timing to hit a dead-quiet gap. --strong looks harder; --random presses blind.
  async qte(spec) {
    if (this.o.noqte) return undefined;
    if (this.o.verbose) console.log(`    ~ ${spec.caption}`);
    (this.stats.qteBy ||= {})[spec.id] = (this.stats.qteBy[spec.id] || 0) + 1;
    if (this.g.state.time.phase !== 'pre') { const w = qteWindow(this.g); (this.stats.qteWin ||= {})[w] = (this.stats.qteWin[w] || 0) + 1; }
    const { wave } = spec;
    const slices = Math.floor(spec.ms / wave.barMs);
    if (!this.o.random && this.r() < (this.o.strong ? 0.1 : 0.04)) return { level: 0.03 };
    let best = 1;
    for (let i = 0, k = this.o.random ? 1 : this.o.strong ? 4 : 2; i < k; i++) best = Math.min(best, wave.bars[wave.behind + Math.floor(this.r() * slices)]);
    return { level: Math.max(0.1, best) };
  }
  // A player at the heartbeat (engine/heart.js): misses a beat now and then, more as it speeds up
  // and the meter climbs. --strong misses less; --random misses a lot.
  async heart(spec) {
    if (this.o.noqte) return undefined;
    const lv = (this.g.state.m.pressure ?? 0) / 100;
    const p = this.o.random ? 0.3 : this.o.strong ? 0.02 + lv * 0.04 : 0.05 + lv * 0.08;
    let misses = 0;
    spec.beats.forEach((b, i) => { if (this.r() < p * (0.5 + i / spec.beats.length)) misses++; });
    (this.stats.heart ||= { n: 0, misses: 0 }).n++;
    this.stats.heart.misses += misses;
    return { misses };
  }
  // A player at the chess read (engine/chess.js): plays the puzzle through. It finds the mate more
  // often the easier the puzzle (--strong: usually); otherwise it makes wrong moves until it fails.
  // Its own dice (so the rest of the bot's choices don't shift when a career has a read).
  async chess(spec) {
    if (this.o.noqte) return undefined;
    const r = this.side('chess');
    const t = (this.stats.chess ||= { n: 0, solved: 0 });
    t.n++;
    const odds = this.o.strong ? [0.97, 0.93, 0.85, 0.75, 0.6] : this.o.random ? [0.5, 0.4, 0.3, 0.2, 0.1] : [0.85, 0.7, 0.5, 0.35, 0.2];
    // A helper (König's Parcae): his hints make it likelier; his answers make it certain.
    const help = spec.helper?.mode === 'answer' ? 1 : spec.helper?.mode === 'hint' ? 0.15 : 0;
    const good = r() < odds[spec.tier - 1] + help;
    const pz = new ChessPuzzle({ ...spec.puzzle }, { retries: spec.retries });
    for (let guard = 0; guard < 40 && !pz.done; guard++) {
      let m = pz.answer();
      if (!good) m = pz.legal().find((x) => !pz.keeps(x)) || m;
      if (!m) break;
      pz.play(m);
    }
    if (pz.solved) t.solved++;
    return { solved: pz.solved, tries: pz.wrong + 1, hints: 0 };
  }
  side(key) {
    const s = this.g.state;
    let h = (s.seed ^ (s.absTurn * 7919) ^ (this.o.strong ? 0x51 : this.o.random ? 0x77 : 0)) >>> 0;
    for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return mulberry(h);
  }
  // A path's own small game or hub (engine/scenes.js `widget`; Agnes Khan): the spec knows how a bot plays it.
  async widget(name, spec) { return spec.bot?.(() => this.r(), this.o); }
  async sceneEnd() {}
  async line() {}
  async card() {}
  async effects() {}
  async check() {}
  async notify(t) { if (this.o.verbose) console.log(`  · ${t}`); }
  async checkpoint() {
    JSON.stringify(this.g.state);
    // Two-month windows that end with quicktime events still on (for the pacing readout).
    const s = this.g.state;
    if (s.time.phase !== 'pre' && s.time.phase !== 'ended' && qteOn(this.g) && (s.time.turn + 1) % 4 === 0 && s.time.step === 'evening') (this.stats.qteWins ||= new Set()).add(qteWindow(this.g));
  }
  async choose({ prompt, options }) {
    this.stats.choices++;
    const open = options.map((o, i) => ({ o, i })).filter((x) => !x.o.locked);
    if (this.o.random) return open[Math.floor(this.r() * open.length)].i;
    // König's House Business: see to the unhappiest house, and pay when the treasury can.
    // (Not one seen to lately: it gives half.)
    if (this.konig && prompt === 'Which house?') return open.map((x) => ({ ...x, v: Number((/· (\d+)%/.exec(x.o.text) || [])[1] ?? 100) + (/Seen to lately/.test(x.o.hint || '') ? 15 : 0) })).sort((a, b) => a.v - b.v)[0].i;
    if (this.konig && prompt === 'How?') {
      const pay = open.find((x) => /^Pay for/.test(x.o.text) && (this.g.state.m.treasury ?? 0) > 250);
      const self = open.find((x) => /^Go yourself/.test(x.o.text));
      return (pay || self || open[0]).i;
    }
    if (this.konig) { const k = this.konigChoose(prompt, open); if (k != null) return k; }
    if (this.khan) { const k = this.khanChoose(prompt, open); if (k != null) return k; }
    // Prefer options with good odds, else random.
    let good = open.filter((x) => x.o.odds == null || x.o.odds > 0.5);
    // --strong turns down the bottle when it has any other choice.
    if (this.o.strong) { const dry = (good.length ? good : open).filter((x) => !DRINKY.test(x.o.text || '')); if (dry.length) good = dry; }
    const pool = good.length ? good : open;
    return pool[Math.floor(this.r() * pool.length)].i;
  }
  // Free actions (entries, shop, money): a few per turn, then a real action.
  free(model) {
    const s = this.g.state;
    if (this.freeTurn !== s.absTurn) { this.freeTurn = s.absTurn; this.freeCount = 0; }
    if (this.freeCount >= 4) return null;
    const go = (sel) => { this.freeCount++; this.stats.free++; return { action: 'free', ...sel }; };
    const myScore = (r) => scoreStats(this.g, s.stats, s.apt, r.distCat, r.surface);
    // Enter any open G1/G2 that looks winnable (a player planning ahead), up to 3 in hand.
    const held = s.career.entries.length;
    // (König's houses enter her for their races themselves: committee.js enterGoals.)
    if (held < 3) {
      const cands = (model.entries || []).filter((e) => !e.entered && e.open && !e.block && e.elig?.ok && !(this.skipEntry ||= new Set()).has(`${e.race.id}-${e.year}`));
      for (const e of cands) {
        this.skipEntry.add(`${e.race.id}-${e.year}`);
        if (this.pickRace([e.race])) return go({ op: 'register', raceId: e.race.id, year: e.year });
      }
    }
    const shop = model.shop;
    if (shop) {
      const want = ['earplugs', 'shoes', 'panels'].find((id) => { const r = shop.rows.find((x) => x.id === id); return r && !r.owned && r.afford && s.m.money > r.price + 150000; });
      if (want) return go({ op: 'buy', item: want });
      if (shop.debt > 0 && s.m.money > 60000) return go({ op: 'repay', amount: Math.min(shop.debt, s.m.money - 40000) });
      const gift = shop.rows.find((x) => x.kind === 'gift' && x.afford && ['incense', 'mandarins'].includes(x.id));
      if (gift && !s.inv[gift.id] && s.m.money > 60000 && this.r() < 0.25) return go({ op: 'buy', item: gift.id });
      if (shop.home?.length && s.m.money > 400000 && this.r() < 0.2) return go({ op: 'sendHome', idx: 0 });
    }
    return null;
  }
  async evening(model) {
    const s = this.g.state;
    const opt = (id) => model.options.find((o) => o.id === id && !o.locked);
    let sel;
    const kv = this.khan && !this.o.random ? this.khanEvening(model) : null;
    if (kv) { this.stats.evenings[kv.action] = (this.stats.evenings[kv.action] || 0) + 1; return kv; }
    if (model.invites.length && this.r() < 0.65) sel = { action: 'invite', idx: Math.floor(this.r() * model.invites.length) };
    else if (opt('date') && opt('date').places.some((p) => p.afford) && this.r() < 0.35) {
      const pl = opt('date').places.filter((p) => p.afford);
      const who = opt('date').partners;
      sel = { action: 'date', target: who.length > 1 ? who[Math.floor(this.r() * who.length)] : who[0], place: pl[Math.floor(this.r() * pl.length)].id };
    } else if (opt('trouble') && this.r() < 0.25) sel = { action: 'trouble' };
    else if (model.withdrawal && this.r() < 0.6) sel = { action: 'drink', where: 'room' };
    else if (!this.o.strong && s.m.alcohol >= 30 && this.r() < 0.25) sel = { action: 'drink', where: 'machine' };
    else if (s.m.energy < 50 || (this.o.strong && s.m.stress >= 50)) sel = { action: 'sleep' };
    else if (opt('visit') && this.r() < 0.45) {
      const v = opt('visit');
      const open = v.people.filter((p) => !p.locked);
      const p = open.find((x) => x.id === 'khan' && this.r() < 0.5) || open[Math.floor(this.r() * open.length)];
      if (p?.canMove && this.r() < 0.5) sel = { action: 'visit', target: p.id, move: true };
      else {
        const gift = v.gifts?.[0];
        sel = { action: 'visit', target: p.id, gift: gift && this.r() < 0.5 ? gift.id : undefined };
      }
    } else if (opt('call') && this.r() < 0.2) sel = { action: 'call' };
    else if (opt('introduce') && this.r() < 0.3) { const ps = opt('introduce').pairs; const pr = ps[Math.floor(this.r() * ps.length)]; sel = { action: 'introduce', a: pr.a, b: pr.b }; }
    else sel = { action: 'sleep' };
    if (model.invites.length) this.stats.invites += model.invites.length;
    this.stats.evenings[sel.action] = (this.stats.evenings[sel.action] || 0) + 1;
    return sel;
  }
  async recap() { this.stats.recaps++; }
  async hub(model) {
    const s = this.g.state;
    const act = (id) => model.actions.find((a) => a.id === id);
    this.stats.maxDebt = Math.max(this.stats.maxDebt, s.m.debt || 0);
    this.stats.maxStress = Math.max(this.stats.maxStress, s.m.stress);
    if (s.m.stress >= 80) this.stats.breaking++;
    // Separate close calls: each time stress climbs to 90+ after having been below 70.
    if (s.m.stress >= 90 && !this._hot) { this._hot = true; this.stats.spikes = (this.stats.spikes || 0) + 1; }
    else if (s.m.stress < 70) this._hot = false;
    if (!this.o.random) { const f = this.free(model); if (f) return f; }
    if (this.o.random) {
      const opts = model.actions.filter((a) => !a.locked && a.id !== 'retire');
      const a = opts[Math.floor(this.r() * opts.length)];
      return this.expand(a);
    }
    if (s.injury) return { action: s.m.money > 20000 || s.time.phase === 'program' ? 'clinic' : 'rest' };
    // Race if a winnable race is available and we haven't raced in the last turn.
    const race = act('race');
    if (this.konig) { const k = this.konigHub(model); if (k) return k; }
    if (this.khan) { const k = this.khanHub(model); if (k) return k; }
    const entered = !race.locked && race.options.find((o) => o.elig.ok && s.career.entries.some((e) => e.raceId === o.race.id && e.year === s.time.year));
    if (entered && !s.injury) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: entered.race }; }
    // (König races her houses' races and G1s only: konigHub. The rest of her days are training.)
    if (!this.konig && !race.locked && s.absTurn - this.stats.lastRaceTurn >= 2 && s.m.energy >= 45) {
      const best = this.pickRace(race.options.filter((o) => o.elig.ok).map((o) => o.race));
      if (best) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: best }; }
      const late = race.options.filter((o) => !o.elig.ok && o.elig.late && s.m.money > (o.elig.fee || 0) + 200000).map((o) => o.race);
      const lb = late.length && this.r() < 0.5 ? this.pickRace(late) : null;
      if (lb) { this.stats.lastRaceTurn = s.absTurn; this.stats.late++; return { action: 'race', race: lb, late: true }; }
    }
    if (s.m.energy < 45) return { action: 'rest' };
    if (s.m.stress > (this.o.strong ? 55 : 65)) return { action: 'outing', dest: 'quiet' };
    const therapy = model.actions.find((a) => a.id === 'path:therapy');
    if (therapy && !therapy.locked && this.r() < 0.15) return { action: 'path:therapy' };
    const social = act('social');
    if (!social.locked && this.r() < 0.16) {
      const open = social.options.filter((o) => !o.locked);
      const khan = open.find((o) => o.id === 'khan');
      const target = khan && this.r() < 0.6 ? khan : open[Math.floor(this.r() * open.length)];
      if (target) return { action: 'social', target: target.id };
    }
    if (s.time.phase === 'post' && s.career.hail === null && s.m.money < 15000) return { action: 'work' };
    const camp = act('camp');
    if (camp && !camp.locked) {
      const ok = camp.options.filter((o) => o.afford && s.m.money > o.cost + 250000);
      if (ok.length) return { action: 'camp', camp: ok[Math.floor(this.r() * ok.length)].id };
    }
    // Train the stat furthest below its target share.
    // --strong plays the way a good player does: train toward the ceilings, not a fixed shape.
    const target = { speed: 1.1, stamina: 1.0, strength: 0.95, willpower: 0.85, intelligence: 0.85, charisma: 0.45 };
    const train = act('train').options;
    let bestStat = null; let bestScore = -1e9;
    for (const o of train) {
      const gap = this.o.strong ? (s.roofs[o.stat] - s.stats[o.stat]) * (o.stat === 'charisma' ? 0.4 : 1) + (o.friendship ? 60 : 0) : target[o.stat] * 800 - s.stats[o.stat];
      const room = s.roofs[o.stat] - s.stats[o.stat];
      const sc = room <= 5 ? -1e6 : gap + o.partners.length * 40;
      if (sc > bestScore) { bestScore = sc; bestStat = o.stat; }
    }
    return { action: 'train', stat: bestStat };
  }
  // König: the houses' races first, then winnable G1s, then House Business when the committee is
  // behind where it needs to be. At war, the War Map's buttons that say a bot would press them
  // (a.bot(game, opts, r): funding, the turn's order, the knights; features/war_council.js), and a
  // path action that says so (a.bot: Go to the Front).
  konigHub(model) {
    const s = this.g.state;
    const path = this.g.path;
    const war = path.panels?.find((p) => p.id === 'war');
    if (s.flags.warOn && !s.flags.warEnd && war) {
      for (const a of war.actions?.(this.g) || []) {
        if (!a.bot?.(this.g, this.o, this.r())) continue;
        const msg = a.run(this.g);
        if (this.o.verbose) console.log(`  · ${msg}`);
      }
    }
    const race = model.actions.find((a) => a.id === 'race');
    const ok = race && !race.locked ? race.options.filter((o) => o.elig.ok) : [];
    const goal = ok.find((o) => (s.kp?.goals || []).some((g) => g.year === s.time.year && !g.status && g.race === o.race.id));
    if (goal && !s.injury) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: goal.race }; }
    if (s.m.energy < 40) return { action: 'rest' };
    for (const d of path.actions || []) {
      if (!d.bot?.(this.g, this.o, this.r())) continue;
      const a = model.actions.find((x) => x.id === `path:${d.id}` && !x.locked);
      if (a) return { action: a.id };
    }
    // Pressure builds on stress: keep stress down first.
    if (s.m.stress >= (this.o.strong ? 45 : 55) || (s.m.pressure ?? 0) >= 60 && s.m.stress >= 30) return { action: 'outing', dest: 'quiet' };
    // High Pressure costs races and the room: a quiet day every other turn brings it down.
    if ((s.m.pressure ?? 0) >= (this.o.strong ? 45 : 55) && s.absTurn % 2 === 0) return { action: 'outing', dest: 'quiet' };
    const meters = Object.keys(path.meters || {}).filter((k) => /^h[A-Z]/.test(k));
    const avg = meters.reduce((a, k) => a + (s.m[k] ?? 0), 0) / Math.max(1, meters.length);
    const target = s.time.phase === 'program' ? ({ 2002: 55, 2003: 62, 2004: 72 }[s.time.year] ?? 55) + 4 : 92;
    const biz = model.actions.find((a) => a.id === 'path:business' && !a.locked);
    const g1 = s.absTurn - this.stats.lastRaceTurn >= 2 ? this.pickRace(ok.filter((o) => o.race.grade === 'G1').map((o) => o.race)) : null;
    // House Business every other turn at most (training matters too), unless the minimum is close.
    const min = target - 4;
    // (--strong, like a player who's behind: every day it's short, every other day otherwise.)
    const rested = s.absTurn - (this.lastBiz ?? -9) >= (this.o.strong ? (avg < min ? 1 : 2) : (avg < min ? 2 : 3));
    const go = () => { this.lastBiz = s.absTurn; return { action: 'path:business' }; };
    if (biz && avg < min && (rested || s.time.turn >= 18)) return go();
    if (g1 && !s.injury) { this.stats.lastRaceTurn = s.absTurn; return { action: 'race', race: g1 }; }
    if (biz && rested && (avg < target || this.r() < 0.25)) return go();
    return null;
  }
  // König's round three (paths/zugzwang_konig/features): a duel's match race.
  // → an option index, or null for the default.
  konigChoose(prompt, open) {
    const s = this.g.state;
    const has = (re) => open.find((x) => re.test(x.o.text || ''));
    if (prompt === 'Kampfrennen?') return ((this.o.strong || this.r() < 0.6) ? has(/^Accept/) : has(/^Refuse/))?.i ?? null;
    const seg = { 'THE BREAK': 'gate', 'EARLY POSITIONING': 'early', 'MIDDLE STAGE': 'middle', 'FINAL CORNER': 'corner', 'THE STRETCH': 'spurt' }[prompt];
    if (seg) {
      const pref = {
        gate: ['focus'],
        early: { front: ['lead'], stalker: ['stalk'], closer: ['settle'], deep: ['save'] }[s.style],
        middle: ['hold'],
        corner: s.stats.intelligence > 450 ? ['gap', 'hold'] : ['wide'],
        spurt: ['allout'],
      }[seg] || [];
      const tac = this.g.content.tactics[seg] || [];
      for (const id of pref) { const lab = tac.find((x) => x.id === id)?.label; const o = lab && open.find((x) => x.o.text === lab); if (o) return o.i; }
      return null;
    }
    if (prompt === 'Who do you take?') return (this.o.strong ? has(/fastest/) : null)?.i ?? null;
    return null;
  }
  // Agnes Khan. `opts.god`: the goddess she keeps to (default: the closest); `opts.obey` (0–1): how
  // often she does what Eejee asks; `opts.oath`: who she swears to push.
  khanSel() { return this.g.state.kh?.cmd && this.g.state.kh.cmd.abs === this.g.state.absTurn ? this.g.state.kh.cmd.sel : null; }
  khanObeys() {
    const k = this.g.state.kh?.cmd;
    if (this._cmdKey !== `${this.g.state.absTurn}:${k?.id}`) { this._cmdKey = `${this.g.state.absTurn}:${k?.id}`; this._obey = this.side('obey')() < (this.o.obey ?? (this.o.strong ? 0.75 : 0.5)); }
    return this._obey;
  }
  khanHub(model) {
    const s = this.g.state;
    const act = (id) => model.actions.find((a) => a.id === id && !a.locked);
    const her = s.m.heresy ?? 0;
    const sel = this.khanSel();
    if (sel?.action && this.khanObeys()) {
      if (sel.action === 'race') { const o = act('race')?.options.find((x) => x.elig.ok); if (o) return { action: 'race', race: o.race }; } else if (act(sel.action)) return { ...sel };
    }
    if (s.m.energy < 38) return { action: 'rest' };
    if (act('path:church') && her >= (this.o.strong ? 42 : 58)) return { action: 'path:church' };
    if (act('path:push')) {
      const id = s.flags.oath || Object.keys(s.kh.push).find((x) => !s.flags[`${x}End`] && s.bonds[x]?.met);
      const r = s.kh.push[id];
      const every = this.o.strong ? 2 : 3;
      if (!r || (s.absTurn - r.last >= every && r.strain < 72) || r.strain >= 80 && s.absTurn - r.last >= 2) return { action: 'path:push' };
    }
    if (act('path:church') && s.m.money < 15000 && s.m.energy > 60) return { action: 'path:church' };
    return null;
  }
  khanEvening(model) {
    const s = this.g.state;
    const opt = (id) => model.options.find((o) => o.id === id && !o.locked);
    const sel = this.khanSel();
    if (sel?.evening && this.khanObeys() && ['sleep', 'call', 'path:vigil'].includes(sel.evening) && opt(sel.evening)) return { action: sel.evening };
    if (opt('path:vigil') && (s.m.heresy ?? 0) >= (this.o.strong ? 60 : 78) && s.m.energy >= 35) return { action: 'path:vigil' };
    return null;
  }
  khanChoose(prompt, open) {
    const s = this.g.state;
    const her = s.m.heresy ?? 0;
    const lights = open.filter((x) => x.o.light);
    if (lights.length >= 2) {
      const gods = ['Darley', 'Godolphin', 'Byerley'];
      const best = gods.map((n, i) => ({ i, v: s.m[`g${n}`] ?? 0, n })).sort((a, b) => b.v - a.v);
      const want = this.o.god ? gods.findIndex((n) => n.toLowerCase() === this.o.god) : best[0].i;
      return (lights[want] || lights[0]).i;
    }
    if (this.o.oath) { const o = open.find((x) => x.o.oath === this.o.oath || (x.o.text || '').includes(this.g.name(this.o.oath))); if (o && !s.flags.oath && s.time.year >= 2003) return o.i; }
    const lit = open.find((x) => x.o.eejee);
    if (lit && this.side(`ch${this.stats.choices}`)() < (this.o.obey ?? (this.o.strong ? 0.75 : 0.5))) return lit.i;
    // Pushing: the hardest thing that won't break her, or a rest when she's close.
    const push = open.filter((x) => /^(She rests|Hate \+)/.test(x.o.hint || ''));
    if (push.length) {
      const id = s.flags.oath || Object.keys(s.kh.push).find((x) => !s.flags[`${x}End`]);
      const st = s.kh.push[id]?.strain ?? 0;
      const m = (re) => push.filter((x) => re.test(x.o.hint));
      const rest = m(/^She rests/);
      const room = 92 - st;
      const pick = st >= 66 && rest.length ? rest : room > 45 && m(/\+\+\+/).length && this.r() < (this.o.strong ? 0.4 : 0.2) ? m(/\+\+\+/) : room > 24 && m(/^Hate \+\+ /).length && this.r() < 0.6 ? m(/^Hate \+\+ /) : m(/^Hate \+(?!\+)/);
      const fresh = pick.filter((x) => !/used to it/.test(x.o.hint));
      const list = fresh.length ? fresh : pick.length ? pick : push;
      return list[Math.floor(this.r() * list.length)].i;
    }
    if (open.some((x) => x.o.text === 'Pray') && open.some((x) => x.o.text === 'Preach')) return open.find((x) => x.o.text === (her >= 45 ? (s.m.money > 90000 ? 'Make an offering' : 'Pray') : s.m.money < 30000 ? 'Work' : 'Preach')).i;
    return null;
  }
  expand(a) {
    switch (a.id) {
      case 'train': return { action: 'train', stat: this.g.content.statIds[Math.floor(this.r() * 6)] };
      case 'social': { const o = a.options.filter((x) => !x.locked); return o.length ? { action: 'social', target: o[0].id } : { action: 'rest' }; }
      case 'outing': return { action: 'outing', dest: ['quiet', 'town', 'night'][Math.floor(this.r() * 3)] };
      case 'camp': { const o = a.options.filter((x) => x.afford); return o.length ? { action: 'camp', camp: o[0].id } : { action: 'rest' }; }
      case 'race': { const o = a.options.filter((x) => x.elig.ok); return o.length ? { action: 'race', race: o[Math.floor(this.r() * o.length)].race } : { action: 'rest' }; }
      default: return { action: a.id };
    }
  }
  pickRace(races) {
    const g = this.g;
    const s = g.state;
    let best = null; let bestVal = -1;
    const myScore = (r) => scoreStats(this.g, s.stats, s.apt, r.distCat, r.surface);
    const gradeVal = { G1: 10, G2: 6, G3: 4, OP: 2, allowance: 1.5, maiden: 1.2, debut: 1.2 };
    for (const r of races) {
      const ids = fieldFor(g, r).slice(0, 13);
      const scores = ids.map((id) => { const x = runnerFromNpc(g, s.world.npcs[id]); return scoreStats(g, x.stats, x.apt, r.distCat, r.surface); }).sort((a, b) => b - a);
      const mine = myScore(r);
      const rank = scores.filter((x) => x > mine).length + 1;
      const val = (rank === 1 ? 1 : rank <= 3 ? 0.5 : rank <= 5 ? 0.15 : 0) * gradeVal[r.grade];
      if (val > bestVal) { bestVal = val; best = r; }
    }
    return bestVal >= 0.5 ? best : null;
  }
  async raceStart() { this.stats.races++; }
  async raceDecision(view, options) {
    const open = options.filter((o) => !o.locked);
    if (this.o.random) return open[Math.floor(this.r() * open.length)].id;
    const seg = view.nextSegment.id;
    const s = this.g.state;
    const pref = {
      gate: ['focus'],
      early: { front: ['lead'], stalker: ['stalk'], closer: ['settle'], deep: ['save'] }[s.style],
      middle: ['slip', 'hold'],
      corner: s.stats.intelligence > 450 ? ['gap', 'hold'] : ['wide'],
      spurt: ['allout'],
    }[seg];
    for (const p of pref) if (open.find((o) => o.id === p)) return p;
    return open[0].id;
  }
  async racePhase() {}
  async raceResult(result) {
    const me = result.order.find((r) => r.isPlayer);
    if (me.place === 1) this.stats.wins++;
    if (this.o.verbose) console.log(`  RACE ${this.g.state.career.races.at(-1).name} [${this.g.state.career.races.at(-1).grade}] → ${me.place}/${result.order.length}`);
  }
  async review(m) {
    const s = this.g.state;
    if (m.kind === 'program') {
      this.stats.reviews.push(m.pass);
      this.stats.yearSnapshots.push({ y: m.year, stats: { ...s.stats }, pass: m.pass, wins: m.summary.wins, graded: m.summary.gradedWins, g1: m.summary.g1Wins });
      return 0;
    }
    return s.time.careerYear >= 6 ? 1 : 0;
  }
  async ending(m) { this.stats.ending = m.id; }
}

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

