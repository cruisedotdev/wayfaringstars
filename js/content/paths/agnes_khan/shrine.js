// The two windows on Agnes Khan's hub (panels in index.js): SHRINE (what the goddesses are doing for her,
// in plain words) and OATH (her rival, as two bars without numbers).
import { standings } from '../../../engine/world.js';
import { GOD, blessings, godName, godOf, kh, oathOf, target, rivalState, hateOf, hateWord, strainWord, nextStar, RIVALS } from './mech.js';
import { eejeeMood } from './eejee.js';

export function shrineView(game) {
  const s = game.state;
  const h = Math.round(s.m.heresy ?? 0);
  const b = blessings(game);
  const blocks = [
    { head: 'HERESY', sub: `${h} / 100` },
    { rows: [{ label: 'Heresy', value: h, max: 100, marks: [40, 65, 85], tone: h >= 65 ? 'down' : undefined }] },
    { text: 'At 100, something comes. Praying, vigils, offerings and obeying lower it. Ignoring Eejee, drinking and gambling raise it.', tone: 'dim' },
    { head: 'BLESSINGS' },
  ];
  if (!b.length) blocks.push({ text: 'None yet. Go to them in your dreams.', tone: 'dim' });
  for (const x of b) blocks.push({ list: [{ name: godName(game, x.g), desc: x.text, right: x.up ? '' : 'Against you', tone: x.up ? undefined : 'down' }] });
  blocks.push({ head: 'EEJEE' }, { text: `${eejeeMood(game)}.` });
  if (s.flags.vigilRun) blocks.push({ text: `Vigils in the last four months: ${s.flags.vigilRun}. The third and after cost much more.`, tone: 'dim' });
  return { blocks };
}

const STAR_ORDER = ['providence', 'opera', 'manowar', 'venus', 'konig'];
export function oathView(game) {
  const s = game.state;
  const f = s.flags;
  const id = target(game) || oathOf(game);
  const blocks = [];
  if (!id) return { blocks: [{ text: 'Nobody to push right now.', tone: 'dim' }] };
  const r = rivalState(game, id);
  const hate = hateOf(game, id);
  blocks.push({ head: game.name(id).toUpperCase(), sub: f.oath ? 'Sworn to the goddesses' : 'Not sworn' });
  if (f.oathLost && f.oath) blocks.push({ text: 'It’s over. She won’t run for you again.', tone: 'down' });
  else if (f.oathOut) blocks.push({ text: 'She’s broken, and out of racing for now.', tone: 'down' });
  blocks.push({ rows: [
    { label: 'Hate', sub: hateWord(hate), value: hate, max: 100, tone: 'up' },
    { label: 'Strain', sub: strainWord(r.strain), value: r.strain, max: 100, tone: r.strain >= 65 ? 'down' : undefined },
  ] });
  blocks.push({ text: 'Hate makes her faster, a little every turn. Strain breaks her when it’s full. It eases when you leave her alone.', tone: 'dim' });
  if (f.oath) {
    const row = standings(game, 'world').find((x) => x.id === id);
    blocks.push({ head: 'HER RANK' }, { text: `#${row?.rank ?? '?'} in the world${f.oathBest ? `. Best: #${f.oathBest}` : ''}.` });
    const w = s.world;
    const win = game.content.config.rollingWindow;
    const next = nextStar(game);
    blocks.push({ list: STAR_ORDER.map((x) => {
      const now = (w.lift?.beat?.[x] ?? -999) > w.t - win;
      return { name: game.name(x), desc: now ? 'Beaten this year' : f[`beat_${x}`] ? 'Beaten once, but not this year' : x === next ? 'Next' : 'Not yet', tone: now ? 'up' : undefined };
    }) });
    blocks.push({ text: 'To pass one of the five she has to finish ahead of her, within the last twelve months.', tone: 'dim' });
  } else {
    const R = RIVALS[id];
    blocks.push({ text: `She runs the ${game.content.calendar.byId[R.race]?.name}. How much she hates you by then decides it.`, tone: 'dim' });
  }
  return { blocks };
}
// path.goal: after the Program, the hub's GOAL window is about her, and never about Khan's own rank.
export function goalView(game) {
  const s = game.state;
  const f = s.flags;
  if (s.time.phase !== 'post') return null;
  const id = oathOf(game);
  const foot = 'Finish No.1 yourself and it’s a sin.';
  if (!id || f.oathLost) return { title: 'GOAL', sub: 'She won’t run for you again.', items: [{ label: 'Late December 2005', note: 'the last day' }], foot };
  const row = standings(game, 'world').find((x) => x.id === id);
  const now = (x) => (s.world.lift?.beat?.[x] ?? -999) > s.world.t - game.content.config.rollingWindow;
  return {
    title: 'GOAL · SHE’S FIRST', sub: `${game.name(id)} · #${row?.rank ?? '?'} in the world`,
    items: STAR_ORDER.map((x) => ({ label: game.name(x), ok: now(x), note: now(x) ? 'beaten this year' : f[`beat_${x}`] ? 'beaten, over a year ago' : null })),
    foot,
  };
}
export { GOD, godOf, kh };
