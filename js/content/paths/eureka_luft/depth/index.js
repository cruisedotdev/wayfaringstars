// Depth-pass content for the Lüft path, one module per area so several writers can work at once.
// Each module default-exports any of:
//   events: []        scenes (see docs/CONTENT_GUIDE.md)
//   castLife: { id: { invites, mail, hesitateMail, goals, lines: { see: { otherId | '_': [] }, train, rest, out } } }
//   giftLines: { id: { love, like, neutral, dislike, repeat, items: { itemId: [] } } }
//   chatter: { id: [string | { when, text }] }      crises: []      diary: []      voice: []      dates: []
import core from './core.js';
import khan from './khan.js';
import khanLife from './khan_life.js';
import konig from './konig.js';
import caviar from './caviar.js';
import linder from './linder.js';
import manowar from './manowar.js';
import flight from './flight.js';
import flora from './flora.js';
import group from './group.js';
import interior from './interior.js';
import money from './money.js';
import depression from './depression.js';
import post from './post.js';
import summit from './summit.js';
import konigCaviar from './konig_caviar.js';
import romance from './romance.js';
import stress from './stress.js';
import noise from './noise.js';
import zange from './zange.js';
import zangeLife from './zange_life.js';
import canon from './canon.js';

export const DEPTH = [core, khan, khanLife, konig, caviar, linder, manowar, flight, flora, group, interior, money, depression, post, summit, konigCaviar, romance, stress, noise, zange, zangeLife, canon];

function mergeInto(dst, src) {
  for (const [k, v] of Object.entries(src || {})) {
    if (Array.isArray(v)) dst[k] = [...(dst[k] || []), ...v];
    else if (v && typeof v === 'object') dst[k] = mergeInto(dst[k] && typeof dst[k] === 'object' && !Array.isArray(dst[k]) ? dst[k] : {}, v);
    else dst[k] = v;
  }
  return dst;
}

export function mergeDepth(mods = DEPTH) {
  const out = { events: [], castLife: {}, giftLines: {}, chatter: {}, crises: [], diary: [], voice: [], dates: [] };
  for (const m of mods) {
    if (!m) continue;
    for (const k of ['events', 'crises', 'diary', 'voice', 'dates']) out[k].push(...(m[k] || []));
    mergeInto(out.castLife, m.castLife);
    mergeInto(out.giftLines, m.giftLines);
    mergeInto(out.chatter, m.chatter);
  }
  return out;
}
