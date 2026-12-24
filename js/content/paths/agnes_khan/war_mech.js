// The Holy War (docs/khan/PLAN.md §1, 45–52; docs/khan/APPROVED_PLAN.md §9): its own hub, a drawn world
// map (js/ui/khan/war.js), played one order a turn from the day she accepts the prophecy to Late December
// 2005. The scenes are in war/*.js; this file is the machinery.
//
//   path.turnMode(game) → warTurn while flags.war is set.
//
// State: state.kh.war = { at, faith: {region}, watch: {region}, danger, judged: { id: 'converted' | 'exile' |
// 'prison' | 'death' }, falls: { bayern, versailles, agnes, tracen }, order: [ids to be judged], log: [] }
// Flags the text reads: war (1), warAt (abs turn) · warFaith (0–100) · warDanger · warFell (how many houses) ·
//   fell_<house> · judge_<id> ('converted' | 'exile' | 'prison' | 'death') · warEnd ('won' | 'martyr' | 'asan')
import { resolveEnding } from '../../../engine/progression.js';
import { playEvent } from '../../../engine/scenes.js';
import { fromPool, eventById } from '../../../engine/events.js';
import { applyEffects } from '../../../engine/effects.js';
import { checkChance } from '../../../engine/conditions.js';
import { kh, ABS, DEADLINE } from './mech.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// lon/lat place the marker on the map; near: where word travels by itself; house: whose seat is here.
export const REGIONS = [
  { id: 'mongolia', name: 'Mongolia', city: 'Mörön', lon: 100, lat: 49, near: ['steppe', 'siberia'], faith: 38, watch: 0, desc: 'Home. They already know the songs.' },
  { id: 'siberia', name: 'Siberia', city: 'Irkutsk', lon: 106, lat: 60, near: ['mongolia', 'steppe'], faith: 14, watch: 2, desc: 'Long roads and very few policemen.' },
  { id: 'steppe', name: 'The Kazakh steppe', city: 'Karaganda', lon: 70, lat: 49, near: ['mongolia', 'siberia', 'anatolia'], faith: 16, watch: 2, desc: 'Old churches of the three, most of them boarded up.' },
  { id: 'japan', name: 'Japan', city: 'Fuchū', lon: 138, lat: 37, near: ['mongolia', 'australia'], faith: 9, watch: 12, house: 'tracen', desc: 'Tracen, the URA, and everyone who ever told you to be quiet.' },
  { id: 'aleppo', name: 'Aleppo', city: 'Aleppo', lon: 38, lat: 35, near: ['anatolia', 'tunis'], faith: 18, watch: 5, desc: 'The First Goddess was born here.' },
  { id: 'anatolia', name: 'Anatolia', city: 'Konya', lon: 32, lat: 40, near: ['aleppo', 'bavaria', 'steppe'], faith: 15, watch: 6, desc: 'The Third Goddess was born here.' },
  { id: 'tunis', name: 'Tunis', city: 'Tunis', lon: 9, lat: 34, near: ['aleppo', 'versailles'], faith: 15, watch: 5, desc: 'The Second Goddess was born here.' },
  { id: 'bavaria', name: 'Bavaria', city: 'Munich', lon: 12, lat: 49.5, near: ['versailles', 'anatolia', 'newmarket'], faith: 3, watch: 22, house: 'bayern', desc: 'Königsstätten Bayern. Knights, walls, and a king.' },
  { id: 'versailles', name: 'France', city: 'Versailles', lon: 1, lat: 46.5, near: ['bavaria', 'newmarket', 'tunis'], faith: 5, watch: 18, house: 'versailles', desc: 'The Royal Stables. They laugh at you in the papers.' },
  { id: 'newmarket', name: 'Britain', city: 'Newmarket', lon: -3, lat: 54, near: ['versailles', 'bavaria', 'kentucky'], faith: 8, watch: 14, desc: 'All three of them lived and died here.' },
  { id: 'hokkaido', name: 'Hokkaido', city: 'Chitose', lon: 143, lat: 44, near: ['japan', 'siberia'], faith: 8, watch: 8, house: 'agnes', desc: 'The Agnes family’s farm. Your name is on the gate.' },
  { id: 'kentucky', name: 'America', city: 'Lexington', lon: -85, lat: 38, near: ['newmarket', 'australia'], faith: 6, watch: 10, desc: 'They have a channel for everything. Even you.' },
  { id: 'australia', name: 'Australia', city: 'Melbourne', lon: 144, lat: -36, near: ['japan', 'kentucky'], faith: 6, watch: 7, desc: 'Very far away from anybody who could stop you.' },
];
export const REGION = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
export const HOUSES = {
  bayern: { name: 'Königsstätten Bayern', at: 'bavaria', need: 55, event: 'khan.war.fall.bayern' },
  versailles: { name: 'The Royal Stables of Versailles', at: 'versailles', need: 50, event: 'khan.war.fall.versailles' },
  agnes: { name: 'The Agnes family', at: 'hokkaido', need: 45, event: 'khan.war.fall.agnes' },
  tracen: { name: 'Tracen and the URA', at: 'japan', need: 50, event: 'khan.war.fall.tracen' },
};
// Who can be judged, and how early in 2005 (nobody dies on screen before she's of age).
export const JUDGED = { luft: ABS(2005, 0), flora: ABS(2005, 0), flight: ABS(2005, 0), caviar: ABS(2005, 0), trainer: ABS(2005, 0), reddesire: ABS(2005, 2), zange: ABS(2005, 11) };
export const WIN = { faith: 58, judged: 3, falls: 4 };

export const war = (game) => kh(game).war;
export const worldFaith = (w) => REGIONS.reduce((a, r) => a + w.faith[r.id], 0) / REGIONS.length;
export function dangerWord(d) { return d >= 85 ? 'They’re at the door' : d >= 65 ? 'They know your face' : d >= 45 ? 'Somebody’s following you' : d >= 22 ? 'People are asking about you' : 'Nobody’s looking for you'; }

// The three she's closest to: they have to be settled, one way or the other (PLAN 49). High rivalry counts.
export function closestThree(game) {
  const b = (id) => { const x = game.bond(id); return x.met ? Math.max(x.bond, (x.rivalry || 0) * 0.8) + (x.rstage ?? 0) * 15 : -1; };
  return Object.keys(JUDGED).filter((id) => b(id) >= 0 && (id !== 'zange' || game.state.flags.zWithKhan)).sort((x, y) => b(y) - b(x)).slice(0, 3).sort((x, y) => JUDGED[x] - JUDGED[y]);
}

// { do: { fn: startWar } } at the end of the prophecy (war/start.js khan.war.prophecy, accepted).
export function startWar(ctx) {
  const game = ctx.game;
  const s = game.state;
  const k = kh(game);
  s.flags.war = 1;
  s.flags.warAt = s.absTurn;
  s.flags.oathLost = true; // racing is over for this run, hers and her rival's
  k.cmd = null;
  k.war = {
    at: 'mongolia', danger: 6, judged: {}, falls: {}, order: closestThree(game), log: [], last: {},
    faith: Object.fromEntries(REGIONS.map((r) => [r.id, r.faith])),
    watch: Object.fromEntries(REGIONS.map((r) => [r.id, r.watch])),
  };
  // What she did before carries over: the ones who heard her preach, and what she did to people.
  k.war.faith.japan += Math.min(18, (s.flags.heard || 0) * 1.5);
  k.war.watch.japan += Math.min(14, (s.flags.cruelties || 0) * 1.5);
  s.time.phase = 'post';
  s.time.step = 'start';
  s.career.status = 'solo';
  s.career.hailTag = 'Holy War';
  s.career.entries = [];
  s.invites = [];
  s.queue = s.queue.filter((q) => q.id.startsWith('khan.war.'));
  sync(game);
  game.log('The Holy War. The Program is over.');
  return [{ text: 'You leave the Star Exchange Program', tone: 'info' }];
}

function sync(game) {
  const w = war(game);
  const f = game.state.flags;
  f.warFaith = Math.round(worldFaith(w));
  f.warDanger = Math.round(w.danger);
  f.warFell = Object.keys(w.falls).length;
  f.warJudged = Object.keys(w.judged).length;
}
// Scenes use these: { do: { fn: faith('japan', 8) } } · danger(−10) · judged('luft', 'converted') · fell('bayern')
export const faith = (region, n) => (ctx) => {
  const w = war(ctx.game);
  for (const r of region === 'all' ? REGIONS.map((x) => x.id) : [region]) w.faith[r] = clamp(w.faith[r] + n, 0, 100);
  sync(ctx.game);
  return [{ text: `${region === 'all' ? 'The world' : REGION[region].name}: faith ${n > 0 ? '↑' : '↓'}`, tone: n > 0 ? 'up' : 'down' }];
};
export const danger = (n) => (ctx) => {
  const w = war(ctx.game);
  w.danger = clamp(w.danger + n, 0, 100);
  sync(ctx.game);
  return [{ text: n > 0 ? 'More danger' : 'Less danger', tone: n > 0 ? 'down' : 'up' }];
};
export const judged = (id, how) => (ctx) => {
  const game = ctx.game;
  const w = war(game);
  w.judged[id] = how;
  game.state.flags[`judge_${id}`] = how;
  if (how === 'converted') {
    // Lüft or Zange on her side: Bayern's walls have a door (PLAN §9).
    if (id === 'luft' || id === 'zange') w.faith.bavaria = clamp(w.faith.bavaria + 34, 0, 100);
    if (id === 'flora' || id === 'flight') w.faith.hokkaido = clamp(w.faith.hokkaido + 28, 0, 100);
    if (id === 'caviar') w.faith.australia = clamp(w.faith.australia + 30, 0, 100);
    if (id === 'trainer') w.faith.japan = clamp(w.faith.japan + 22, 0, 100);
    if (id === 'reddesire') w.faith.hokkaido = clamp(w.faith.hokkaido + 20, 0, 100);
  } else { w.danger = clamp(w.danger + (how === 'death' ? 4 : 7), 0, 100); const n = game.state.world.npcs[id]; if (n) n.ret = true; }
  sync(game);
  return [{ text: `${game.name(id)}: ${{ converted: 'with you', exile: 'exiled', prison: 'imprisoned', death: 'dead' }[how]}`, tone: 'info' }];
};
export const fell = (id) => (ctx) => {
  const w = war(ctx.game);
  w.falls[id] = ctx.game.state.absTurn;
  ctx.game.state.flags[`fell_${id}`] = true;
  w.watch[HOUSES[id].at] = 0;
  w.faith[HOUSES[id].at] = clamp(w.faith[HOUSES[id].at] + 18, 0, 100);
  sync(ctx.game);
  return [{ text: `${HOUSES[id].name} has fallen`, tone: 'up' }];
};

// ── orders ──
export const near = (w, to) => to === w.at || REGION[w.at].near.includes(to) || REGION[to].near.includes(w.at) || w.faith[to] >= 45;
export function strikeReady(w, region) {
  const h = Object.entries(HOUSES).find(([id, x]) => x.at === region && !w.falls[id]);
  return h ? { id: h[0], ...h[1], ok: w.faith[region] >= h[1].need } : null;
}
export function orders(game, region) {
  const w = war(game);
  const there = near(w, region);
  const st = strikeReady(w, region);
  const p = preachOdds(game, region);
  const out = [];
  if (!there) out.push({ id: 'travel', label: 'Travel there', desc: 'Takes the turn. Too far to do anything else.' });
  if (there) {
    out.push({ id: 'preach', label: 'Preach', desc: `Faith up · ${Math.round(p * 100)}% to win the crowd` });
    out.push({ id: 'convert', label: 'Win over someone who matters', desc: 'Faith up, watch down · costs nothing but the day' });
    if (st) out.push({ id: 'fall', label: `Bring down ${st.name}`, desc: st.ok ? 'They fall · danger up' : `Needs faith ${st.need} here`, locked: !st.ok, big: true });
    else out.push({ id: 'strike', label: 'Strike', desc: 'Breaks their watch · danger up' });
  }
  out.push({ id: 'low', label: 'Lie low', desc: 'Danger down' });
  return out;
}
const preachOdds = (game, region) => checkChance(game.state.stats.charisma + war(game).faith[region] * 2, 420, 110);

function carry(game, region, order) {
  const w = war(game);
  const rng = game.rng;
  const add = (r, n) => { w.faith[r] = clamp(w.faith[r] + n, 0, 100); };
  const see = (r, n) => { w.watch[r] = clamp(w.watch[r] + n, 0, 100); };
  const back = w.at;
  if (order !== 'low') w.at = region;
  switch (order) {
    case 'travel': add(region, 4); return { pool: 'war:travel' };
    case 'preach': {
      const ok = rng.next() < preachOdds(game, region);
      add(region, ok ? rng.int(13, 18) : rng.int(5, 8)); see(region, ok ? 9 : 5);
      if (ok) for (const r of REGION[region].near) add(r, 2);
      return { pool: ok ? 'war:preach' : 'war:unheard' };
    }
    case 'convert': add(region, rng.int(8, 12)); see(region, -10); return { pool: 'war:convert' };
    case 'strike': add(region, 3); see(region, -34); w.danger = clamp(w.danger + 9, 0, 100); return { pool: 'war:strike' };
    case 'fall': w.danger = clamp(w.danger + 12, 0, 100); return { event: strikeReady(w, region)?.event };
    default: w.at = back; w.danger = clamp(w.danger - 18, 0, 100); for (const r of REGIONS) see(r.id, -5); return { pool: 'war:hide' };
  }
}
// What happens on its own after her order: word travels, people start watching, and they look for her.
function spread(game) {
  const w = war(game);
  const next = { ...w.faith };
  for (const r of REGIONS) {
    const pull = r.near.reduce((a, n) => a + Math.max(0, w.faith[n] - w.faith[r.id]), 0);
    next[r.id] = clamp(w.faith[r.id] + 0.3 + w.faith[r.id] * 0.013 + pull * 0.015 - (w.watch[r.id] > 55 ? 2 : 0), 0, 100);
    w.watch[r.id] = clamp(w.watch[r.id] + (w.faith[r.id] > 25 ? 1.2 : 0.2), 0, 100);
  }
  w.faith = next;
  const standing = 4 - Object.keys(w.falls).length;
  w.danger = clamp(w.danger + 1.8 + standing * 0.8 + w.watch[w.at] * 0.09, 0, 100);
}

function finish(game, how) {
  const s = game.state;
  s.flags.warEnd = how;
  s.flags.endBy = 'war';
  s.pendingEnding = resolveEnding(game);
}
const say = (game, io, ev) => (ev ? playEvent(game, io, ev) : null);

// One turn of the war (path.turnMode).
export async function warTurn(game, io, { endTurn }) {
  const s = game.state;
  const w = war(game);
  if (s.time.step === 'start') {
    s.turnNotes = [];
    // Someone's turn to be judged: her scene, first thing.
    const id = w.order.find((x) => !w.judged[x]);
    if (id && s.absTurn >= Math.max(JUDGED[id], (w.last.judge ?? -99) + 3) && Object.keys(w.falls).length >= Math.min(3, Object.keys(w.judged).length)) {
      w.last.judge = s.absTurn;
      await say(game, io, eventById(game, `khan.war.judge.${id}`));
    }
    if (s.pendingEnding) return;
    const due = s.queue.filter((q) => q.at <= s.absTurn);
    s.queue = s.queue.filter((q) => q.at > s.absTurn);
    for (const q of due) { await say(game, io, game.content.eventIndex[q.id]); if (s.pendingEnding) return; }
    const ev = fromPool(game, 'war:turn');
    if (ev && (s.absTurn - (w.last.scene ?? -9) >= 2)) { w.last.scene = s.absTurn; await say(game, io, ev); }
    if (s.pendingEnding) return;
    s.time.step = 'hub';
  }
  await io.checkpoint();
  let order = 'low';
  if (s.time.step === 'hub') {
    const spec = { model: warModel(game), orders: (region) => orders(game, region), bot: (r) => botOrder(game, r) };
    const sel = (io.widget ? await io.widget('war', spec) : botOrder(game, () => 0.5)) || { region: w.at, order: 'low' };
    order = sel.order;
    const did = carry(game, sel.region, order);
    sync(game);
    s.time.step = 'acting';
    const ev = did.event ? eventById(game, did.event) : fromPool(game, `${did.pool}:${sel.region}`) || fromPool(game, did.pool);
    await say(game, io, ev);
    if (s.pendingEnding) return;
  }
  spread(game);
  sync(game);
  w.log.unshift([s.absTurn, Math.round(worldFaith(w))]);
  w.log.length = Math.min(w.log.length, 40);
  if (Object.keys(w.judged).length >= Math.min(WIN.judged, w.order.length) && worldFaith(w) >= WIN.faith && Object.keys(w.falls).length >= WIN.falls) { finish(game, 'won'); return; }
  // "They're at the door" means it: from there on, anything but lying low can be the day.
  if (w.danger >= 100 || (w.danger >= 85 && order !== 'low' && game.rng.next() < (w.danger - 80) * 0.02)) { finish(game, 'martyr'); return; }
  if (s.absTurn >= DEADLINE) { finish(game, 'asan'); return; }
  await endTurn(game, io, { quiet: true });
}

export function warModel(game) {
  const w = war(game);
  const s = game.state;
  return {
    regions: REGIONS.map((r) => ({ ...r, faith: w.faith[r.id], watch: w.watch[r.id], here: w.at === r.id, near: near(w, r.id), fell: r.house && !!w.falls[r.house] })),
    at: w.at, danger: w.danger, dangerWord: dangerWord(w.danger), faith: worldFaith(w), need: WIN,
    falls: Object.entries(HOUSES).map(([id, h]) => ({ id, name: h.name, done: !!w.falls[id] })),
    judged: w.order.map((id) => ({ id, name: game.name(id), color: game.content.cast[id]?.color, how: w.judged[id] || null })),
    left: DEADLINE - s.absTurn,
  };
}

function botOrder(game, r) {
  const w = war(game);
  if (w.danger >= 62) return { region: w.at, order: 'low' };
  const ready = REGIONS.map((x) => ({ x, st: strikeReady(w, x.id) })).filter((o) => o.st?.ok && near(w, o.x.id));
  if (ready.length) return { region: ready[0].x.id, order: 'fall' };
  // The seats of the houses that still stand, then wherever it's lowest.
  const seats = Object.entries(HOUSES).filter(([id]) => !w.falls[id]).map(([, h]) => h.at).filter((id) => near(w, id));
  const to = seats.length && r() < 0.75 ? seats.sort((a, b) => w.faith[b] - w.faith[a])[0] : REGIONS.filter((x) => near(w, x.id)).sort((a, b) => w.faith[a.id] - w.faith[b.id])[0].id;
  return { region: to, order: w.watch[to] > 55 ? 'convert' : 'preach' };
}
export { applyEffects };
