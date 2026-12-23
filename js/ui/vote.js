// A committee vote, played out (König's motions: committee.js motion(), engine/scenes.js voteBeat).
// The houses' seats sit in a semicircle, all grey; the secretary reads them one at a time
// ("House Beowulf → For", each name replacing the last) and each seat takes its colour: cream green
// for, cream red against, cream yellow abstaining. The Head's chair sits in the middle and only
// lights on a tie. Click (or a key) to skip to the count.
import { h, modalOpen } from './dom.js';
import { isKey } from './keys.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const k of kids) if (k != null) el.append(k);
  return el;
};
const WORD = { for: 'For', against: 'Against', abstain: 'Abstains' };

// The drawing: W×H, the arc's centre at (CX, CY).
const W = 420, H = 236, CX = 210, CY = 196, R = 142, SEAT = 21;

function hemicycle(seats, head) {
  const n = seats.length;
  const root = svg('svg', { class: 'vote-hemi', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'The committee’s seats' });
  root.append(svg('path', { class: 'vote-arc', d: `M ${CX - R - 34} ${CY} A ${R + 34} ${R + 34} 0 0 1 ${CX + R + 34} ${CY}` }));
  root.append(svg('line', { class: 'vote-floor', x1: CX - R - 40, y1: CY + 0.5, x2: CX + R + 40, y2: CY + 0.5 }));
  const dots = seats.map((s, i) => {
    const a = Math.PI - (i + 0.5) * (Math.PI / n);
    const x = CX + R * Math.cos(a);
    const y = CY - R * Math.sin(a);
    const lx = CX + (R + SEAT + 16) * Math.cos(a);
    const ly = CY - (R + SEAT + 16) * Math.sin(a);
    const c = svg('circle', { class: 'vote-seat', cx: x.toFixed(1), cy: y.toFixed(1), r: SEAT });
    c.append(svg('title', {}, s.name));
    const anchor = Math.cos(a) > 0.25 ? 'start' : Math.cos(a) < -0.25 ? 'end' : 'middle';
    const t = svg('text', { class: 'vote-name', x: lx.toFixed(1), y: (ly + 4).toFixed(1), 'text-anchor': anchor }, s.short);
    root.append(c, t);
    return { c, t };
  });
  const chair = svg('circle', { class: 'vote-seat head', cx: CX, cy: CY - 46, r: 15 });
  chair.append(svg('title', {}, `The Head of Estate: ${head.name}`));
  root.append(chair, svg('text', { class: 'vote-name head', x: CX, y: CY - 14, 'text-anchor': 'middle' }, 'HEAD'));
  return { root, dots, chair };
}

// spec: the vote (see engine/scenes.js). opts.instant: no animation. → { el, start(), promise }
export function voteWidget(spec, { instant = false, sound = null } = {}) {
  const { root, dots, chair } = hemicycle(spec.seats, spec.head);
  const tick = h('div.vote-tick', { role: 'status', 'aria-live': 'polite' }, '\u00a0');
  const result = h('div.vote-result');
  const el = h('div.vote', spec.title ? h('div.vote-title', spec.title) : null, tick, root, result);
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  let i = 0;
  let timer = 0;
  let done = false;

  const show = (k) => {
    const s = spec.seats[k];
    dots[k].c.setAttribute('class', `vote-seat ${s.vote} in`);
    dots[k].t.setAttribute('class', `vote-name ${s.vote}`);
    tick.replaceChildren(h('span.vt-house', s.name), h('span.vt-arrow', ' → '), h(`span.vt-vote.${s.vote}`, WORD[s.vote] || s.vote));
  };
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    for (let k = 0; k < spec.seats.length; k++) show(k);
    // The last name stays up only while it's being read; at the end, the count.
    tick.replaceChildren(...[
      h('span.vt-n.for', `${spec.fors} for`), h('span.vt-sep', ' · '),
      h('span.vt-n.against', `${spec.ags} against`),
      ...(spec.abs ? [h('span.vt-sep', ' · '), h('span.vt-n.abstain', `${spec.abs} abstaining`)] : [])]);
    if (spec.tie && spec.head.vote) {
      chair.setAttribute('class', `vote-seat head ${spec.head.vote} in`);
    }
    result.replaceChildren(...[
      spec.tieText ? h('div.vote-tie', spec.tieText) : null,
      h(`div.vote-out.${spec.won === false ? 'lost' : spec.won ? 'won' : 'plain'}`, spec.carried ? 'CARRIED' : 'FALLS')].filter(Boolean));
    sound?.(spec.won === false ? 'checkFail' : spec.won ? 'checkOk' : 'card');
    el.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
    resolve();
  };
  // (Stopped here: the click that skips the count mustn't also be the one that moves the story on.)
  const onClick = (e) => { e.stopPropagation(); finish(); };
  const onKey = (e) => { if (!modalOpen() && isKey(e, 'voteSkip')) { e.preventDefault(); finish(); } };
  const step = () => {
    if (done) return;
    if (i >= spec.seats.length) { timer = setTimeout(finish, 420); return; }
    show(i++);
    sound?.('sys');
    timer = setTimeout(step, 480);
  };
  return {
    el, promise,
    start() {
      if (instant) { finish(); return; }
      el.addEventListener('click', onClick);
      document.addEventListener('keydown', onKey);
      timer = setTimeout(step, 350);
    },
  };
}

// The finished vote, for the LOG.
export function voteRecord(spec) {
  return { s: 'vote', title: spec.title || '', seats: spec.seats.map((x) => [x.name, x.short, x.vote]), head: [spec.head.name, spec.tie ? spec.head.vote : null], fors: spec.fors, ags: spec.ags, abs: spec.abs, tie: !!spec.tie, tieText: spec.tieText || null, carried: !!spec.carried, won: spec.won };
}
export function voteFromRecord(r) {
  return { title: r.title, seats: r.seats.map(([name, short, vote]) => ({ name, short, vote })), head: { name: r.head[0], vote: r.head[1] }, fors: r.fors, ags: r.ags, abs: r.abs, tie: r.tie, tieText: r.tieText, carried: r.carried, won: r.won };
}
