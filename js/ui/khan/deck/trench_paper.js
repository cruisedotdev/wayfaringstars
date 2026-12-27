// Everything that's written down in the trench (Agnes Khan's horror; docs/khan/HORROR18.md §9.1). What's in front of her eyes is in trench_mask.js.
//
//   sheet(root, label, el, acts)     a piece of paper over the picture. acts: { 'WHAT IT SAYS ON THE BUTTON': fn }, and it's put away after any of them
//   noteEl · messageEl({ late }) · pileEl · slipEl        what's on them: the counselor's note, the message, the ones that are in the tray already, and what she's got left when she's lost it
//   cover(G, k, who)      the envelope, as something that she can hold. k: 0 it's clean, 1 there's mud on it, 2 a corner's gone     who: 0 THE OFFICE, 1 THE OFFICER, and somebody else has written that
//   noteIn(G) · slipIn(G, late)      the note, and the message without its envelope, with the stamp on it or without
import { btn, h } from '../../dom.js';
import { textures } from '../places.js';
import { lampsOf } from '../stands.js';
import { make, shine, noise, st } from './trench_kit.js';

export function sheet(root, label, el, acts) { const row = h('div.actions', Object.entries(acts).map(([t, f]) => btn(t, () => { box.remove(); f(); }, { cls: 'pixel' }))); const box = h('div.trench-sheet', { role: 'dialog', 'aria-label': label }, el, row); root.append(box); row.querySelector('button')?.focus({ preventScroll: true }); return box; }

export const NOTE = ['Dear Miss Khan,', 'Could you drop this off at the office for me tonight? They need it before the morning, and I’m no good on the stairs with my hip.', 'I’d have knocked, but my watch has stopped, and I don’t know how late it is.', 'I’ve heard that you’re very fast.', 'Ms. Sakuma'];
export const noteEl = () => h('div.trench-letter.neat', NOTE.map((t) => h('p', t)));
// It's always the same message, and it's always in her handwriting.
export const MESSAGE = ['There are three trucks on the north road, and they’ve got their lights off.', 'Get everybody out of the church. There’s only one door.', 'I’m coming as fast as I can.'];
const stamp = () => h('div.trench-stamp', h('b', 'RECEIVED'), '40 MINUTES LATE');
export const messageEl = ({ late = false } = {}) => h('div.trench-letter.form', h('div.head', h('span', 'MESSAGE'), h('span', 'TO: the officer'), h('span', 'FROM: A. Khan')), MESSAGE.map((t) => h('p', t)), late ? stamp() : null);
// Three out of the tray: one from the top, one from the middle, and the one that's right at the bottom.
const OLD = [['two', 'There are 3 trucks on the north road. They havent got there lights on. Get everybody out of the church.'], ['six', '3 trucks NO LIGHTS. get evrybody out of the church. I am coming']];
export const pileEl = () => h('div.trench-pile', OLD.map(([c, t]) => h(`div.trench-letter.form.${c}`, h('p', t), stamp())));
// It's all printed already, and whatever isn't true gets crossed out.
export const SLIP = [['is at the hospital.', 1], ['has been taken prisoner.', 1], ['is dead.', 1], ['was too slow.', 0]];
export const slipEl = () => h('div.trench-card', h('p.small', 'THE MESSAGE WAS NOT DELIVERED. Cross out whatever isn’t true.'), h('p', 'The runner'), SLIP.map(([t, out]) => h('p', out ? h('s', t) : t)), h('p.name', 'A. Khan'));

// ───────────────────────── the same, in her hands ─────────────────────────
const drawn = (name, w, hh, f) => { const T = textures(name); if (T.own) return name; const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const g = cv.getContext('2d', { willReadFrequently: true }); f(g, cv); delete T.data; Object.assign(T, { canvas: cv, once: true, mode: 0, gain: 1, bump: 0, own: true, skin: [0, 0.03, 0.7] }); return name; };
export const envelope = (k, who) => drawn(`tr-cover ${k} ${who}`, 512, 256, (g) => {
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#8a8a8a'; g.lineWidth = 3; g.strokeRect(3, 3, 506, 250); g.beginPath(); g.moveTo(6, 6); g.lineTo(256, 96); g.lineTo(506, 6); g.strokeStyle = '#bdbdbd'; g.stroke(); g.fillStyle = '#141414'; g.textAlign = 'center';
  if (!who) { g.font = 'italic 62px Georgia, "Times New Roman", serif'; g.fillText('The Office', 256, 168); g.fillRect(150, 186, 212, 2.5); } else { [...'THE OFFICER'].forEach((c, i) => { g.save(); g.translate(58 + i * 40, 172 + (i * 37 % 11) - 5); g.rotate(((i * 53 % 13) - 6) * 0.022); g.font = 'bold 74px "Segoe Print", "Bradley Hand", cursive'; g.fillText(c, 0, 0); g.fillText(c, 2, 1); g.restore(); }); g.lineWidth = 7; g.strokeStyle = '#141414'; g.beginPath(); g.moveTo(52, 198); g.lineTo(470, 190); g.moveTo(66, 210); g.lineTo(455, 204); g.stroke(); }
  if (k) { const im = g.getImageData(0, 0, 512, 256); for (let i = 0; i < 512 * 256; i++) { const [x, y] = [i % 512, i >> 9]; const n = noise(x / 60, y / 60, 3) * 0.6 + noise(x / 17, y / 17, 4) * 0.4; const q = st(0.62 - 0.1 * k, 0.72 - 0.1 * k, n + 0.12 * (x / 512)); const v = (1 - q) + q * (0.3 + 0.25 * noise(x / 5, y / 5, 6)); for (let c = 0; c < 3; c++) im.data[i * 4 + c] *= v; } g.putImageData(im, 0, 0); }
});
const flat = (G, mat, pts, w, hh, sh) => { const m = make(); for (let i = 1; i < pts.length - 1; i++) { const l = [pts[0], pts[i], pts[i + 1]]; m.tri(mat, ...l.map(([x, y]) => [x, y, 0.001]), ...l.map(([x, y]) => [x / w + 0.5, y / hh + 0.5]), 1, [0, 0, 1]); } return G.mesh(shine(m, lampsOf(sh), { sky: () => 1, clear: () => 1 }), { cast: false }); };
export function cover(G, k = 0, who = 0, sh = 0.75) { const e = [0, 0.012, 0.07][k]; return flat(G, envelope(k, who), [[-0.115, -0.06], [0.115 - e, -0.06], [0.115 - e * 0.45, -0.06 + e * 0.35], [0.115, -0.06 + e * 0.8], [0.115, 0.06], [-0.115, 0.06]], 0.23, 0.12, sh); }
const lines = (g, l, x, y, step, font) => { g.font = font; l.forEach((t, i) => g.fillText(t, x, y + i * step)); };
const page = (name, f) => drawn(name, 256, 256, (g) => { g.fillStyle = '#dadada'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1a1a1a'; f(g); });
const card = (G, name, sh, w = 0.15, hh = 0.19) => flat(G, name, [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]], w, hh, sh);
export const noteIn = (G, sh = 0.6) => card(G, page('tr-note', (g) => lines(g, ['Dear Miss Khan,', 'Could you drop this', 'off at the office for', 'me tonight? They', 'need it before the', 'morning, and I’m no', 'good on the stairs'], 20, 40, 31, 'italic 25px Georgia, serif')), sh);
export const slipIn = (G, late = false, sh = 0.75) => card(G, page(`tr-slip ${late}`, (g) => { g.fillRect(14, 40, 228, 3); g.font = 'bold 20px "Courier New", monospace'; g.fillText('MESSAGE', 16, 30); lines(g, ['There are three trucks', 'on the north road, and', 'they’ve got their lights', 'off. Get everybody out'], 18, 78, 34, '34px "Reenie Beanie", "Segoe Print", cursive'); if (late) { g.save(); g.translate(130, 208); g.rotate(-0.1); g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; g.strokeRect(-104, -30, 208, 60); g.textAlign = 'center'; g.font = 'bold 32px Impact, "Arial Narrow", sans-serif'; g.fillText('RECEIVED', 0, 2); g.font = 'bold 19px Impact, "Arial Narrow", sans-serif'; g.fillText('40 MINUTES LATE', 0, 23); g.restore(); } }), sh);
