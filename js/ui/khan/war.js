// The Holy War's hub (Agnes Khan; content/paths/agnes_khan/war_mech.js): a dotted map of the world that
// turns gold where they've started to believe, and one order a turn. The model and the orders come in
// `spec`; this only draws them. → { region, order }
import { h, clear, win, bar, btn } from '../dom.js';
import { sfx } from '../sfx.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { toast } from '../dom.js';

// ── land ── coarse outlines (lon, lat); only good enough for dots.
const LAND = [
  // Europe and Asia
  [[-9, 37], [-9, 43], [-1, 43.5], [-4.5, 48], [2, 51], [8, 54], [8.5, 57], [12, 56], [11, 54], [20, 54.5], [24, 59], [30, 60], [22, 60], [22, 63], [26, 65.5], [22, 65.5], [17, 61], [18, 59.5], [13, 55.5], [10, 59], [5, 59], [5, 62], [14, 68], [25, 71], [41, 67], [35, 64], [45, 66], [60, 69], [68, 73], [80, 73], [105, 77.5], [113, 74], [140, 73], [160, 70], [180, 69], [178, 63], [163, 60], [162, 56], [156, 51], [156, 60], [143, 59], [135, 54.5], [141, 52], [140, 48], [131, 43], [129, 41], [129, 35.5], [126, 34.5], [125, 39.5], [121, 40.5], [118, 39], [122, 37], [119, 35], [122, 30.5], [118, 24], [110, 21], [106, 20], [109, 13], [105, 8.5], [101, 13], [100, 8], [104, 1.5], [101, 3], [98, 9], [97, 17], [91, 22.5], [87, 21], [80, 15], [80, 12], [77.5, 8], [73, 16], [72, 21], [67, 25], [57, 26], [51, 28], [49, 30], [51, 25], [56, 25.5], [60, 22.5], [55, 17], [44, 12.5], [39, 21], [35, 28], [34.5, 32], [36, 36.5], [30, 36.5], [27, 37], [27, 40], [23, 40.5], [24, 38], [22, 36.7], [19.5, 41], [14, 45], [18, 40], [16, 38], [10, 44], [3, 43], [0, 39], [-5, 36]],
  // Africa
  [[-6, 35.5], [10, 37], [11, 33.5], [20, 31], [32, 31], [35, 27], [43, 12], [51, 12], [40, -3], [40, -15], [35, -20], [32, -28], [27, -34], [18, -34.5], [12, -17], [13, -6], [9, 1], [9, 4.5], [-8, 4.5], [-17, 14], [-16, 23], [-10, 30]],
  // Britain, Ireland, Iceland
  [[-5.5, 50], [1.5, 51.3], [1.5, 53], [-2, 56], [-3, 58.6], [-6, 57.5], [-3.5, 54.5], [-4.5, 52.5]], [[-10, 52], [-6, 52.2], [-6, 55], [-9, 54.5]], [[-23, 64], [-14, 64.5], [-15, 66.4], [-23, 66]],
  // Japan, Sakhalin, Taiwan
  [[130, 31.2], [132, 33.8], [136, 33.6], [140.8, 35.5], [142, 39.5], [141, 41.5], [139.8, 38.5], [136.5, 37], [131, 34.3]], [[140, 41.6], [145.5, 43.3], [142, 45.4], [140.5, 43.2]], [[120, 23], [121.5, 25.2], [121, 22]],
  // Indonesia, the Philippines, New Guinea
  [[95.5, 5.5], [106, -5.8], [104, -5.5], [98, 1]], [[105.5, -6.5], [114.5, -7.8], [114, -8.7], [106, -7.6]], [[109, 1.5], [117, 6.8], [118.5, 1], [116, -4], [110, -2.5]], [[119.5, 1], [125, 1.5], [121, -5.5], [119.5, -5]], [[131, -1], [141, -3], [150.5, -10.5], [142, -9], [138, -8]], [[120, 18.5], [122, 18], [126, 7], [122, 7.5], [120.5, 14]],
  // Australia, New Zealand, Madagascar
  [[114, -22], [122, -18], [130, -12], [136, -12], [136, -16], [140.5, -17.5], [142.5, -11], [146, -19], [153.5, -27], [150, -37.5], [144, -38.8], [138, -35], [131, -31.5], [117, -35], [115, -34]], [[173, -35], [178, -38], [175, -41.5], [172.5, -40.5], [168, -46.5], [171, -44]], [[44, -16], [50, -15.5], [47, -25], [44, -24]],
  // North America
  [[-168, 66], [-156, 71], [-128, 70], [-115, 68], [-95, 68], [-95, 72], [-82, 69.5], [-94, 60], [-82, 55], [-79, 51.5], [-78, 62], [-65, 60], [-56, 53], [-60, 50], [-65, 47], [-70, 43.5], [-74, 40], [-76, 35], [-81, 31], [-80, 25.5], [-83, 29.5], [-94, 29.5], [-97.5, 26], [-97, 20], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-83.5, 15], [-83, 10], [-78, 8.5], [-81, 7.5], [-86, 11.5], [-94, 16], [-105, 20], [-113, 31], [-110, 23], [-117, 32.5], [-124, 40], [-124, 48], [-135, 58], [-152, 60], [-165, 55], [-158, 58.5], [-166, 61.5]],
  // Greenland, Cuba, the Arctic islands
  [[-55, 70], [-45, 60], [-40, 65], [-20, 71], [-20, 81], [-60, 82], [-70, 77]], [[-85, 22], [-75, 20], [-78, 22.5]], [[-90, 74], [-78, 73], [-62, 66.5], [-72, 63], [-78, 66]], [[-117, 70], [-105, 69], [-105, 73], [-118, 73.5]],
  // South America
  [[-78, 8], [-72, 12], [-61, 10.5], [-51, 4], [-50, 0], [-35, -6], [-39, -17], [-48, -26], [-57, -36], [-65, -42], [-67, -50], [-69, -55], [-75, -50], [-71, -30], [-70, -18], [-81, -5], [-80, 1]],
];
function inside(lon, lat, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const LAT_TOP = 76; const LAT_BOT = -50;
const STEP = 2.6; // degrees between dots
let dots = null;
function land() {
  if (dots) return dots;
  dots = [];
  for (let lat = LAT_TOP; lat > LAT_BOT; lat -= STEP) {
    const odd = Math.round((LAT_TOP - lat) / STEP) % 2;
    for (let lon = -170 + (odd ? STEP / 2 : 0); lon < 180; lon += STEP) if (LAND.some((p) => inside(lon, lat, p))) dots.push({ lon, lat, r: hash(lon, lat) });
  }
  return dots;
}
const hash = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

// Where a name goes when its neighbour is in the way (right of the marker otherwise).
const LABEL = { newmarket: 'lab-l', versailles: 'lab-l', tunis: 'lab-l', steppe: 'lab-t', aleppo: 'lab-b' };
const COLD = [92, 92, 92]; const GOLD = [240, 196, 92];
const mix = (t) => `rgb(${COLD.map((c, i) => Math.round(c + (GOLD[i] - c) * t)).join(',')})`;

export function warWidget(io, { model, orders }) {
  return new Promise((resolve) => {
    io.renderTopbar();
    drone.set('war', 4);
    io.story = null;
    const stage = io.stage;
    clear(stage);
    let sel = model.at;
    const canvas = h('canvas.war-map', { role: 'img', 'aria-label': 'A map of the world. Gold is where they believe.' });
    const pins = h('div.war-pins');
    const side = h('div.war-side');
    const R = Object.fromEntries(model.regions.map((r) => [r.id, r]));

    const pct = (r) => ({ x: ((r.lon + 170) / 350) * 100, y: ((LAT_TOP - r.lat) / (LAT_TOP - LAT_BOT)) * 100 });
    const near = (d) => {
      // Faith under a dot: the nearest two places, weighted by distance (going round the date line).
      let a = 0; let tw = 0;
      for (const r of model.regions) {
        let dx = Math.abs(d.lon - r.lon); if (dx > 180) dx = 360 - dx;
        const q = dx * dx * 0.7 + (d.lat - r.lat) ** 2;
        const w = 1 / (q * q + 900);
        a += r.faith * w; tw += w;
      }
      return a / tw / 100;
    };
    let raf = 0;
    const draw = (t = 0) => {
      if (!canvas.isConnected && t) return;
      const dpr = window.devicePixelRatio || 1;
      const W = canvas.clientWidth || 860; const H = canvas.clientHeight || 340;
      if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      const g = canvas.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const s = Math.max(1.6, W / 420);
      for (const d of land()) {
        const f = d.f ?? (d.f = near(d));
        const on = Math.max(0, Math.min(1, (f - d.r * 0.85) * 5 + 0.1));
        const tw = on > 0.4 && !still() ? 0.82 + 0.18 * Math.sin(t / 900 + d.r * 20) : 1;
        g.fillStyle = mix(on);
        g.globalAlpha = (0.35 + on * 0.65) * tw;
        const p = pct(d);
        g.beginPath(); g.arc((p.x / 100) * W, (p.y / 100) * H, s * (0.62 + on * 0.4), 0, 6.3); g.fill();
      }
      g.globalAlpha = 1;
      if (!still()) raf = setTimeout(() => requestAnimationFrame(draw), 90);
    };
    for (const d of land()) delete d.f;

    const done = (order) => { clearTimeout(raf); document.removeEventListener('keydown', onKey); sfx.play('select'); resolve({ region: sel, order }); };
    const renderPins = () => {
      clear(pins);
      for (const r of model.regions) {
        const p = pct(r);
        pins.append(h(`button.war-pin${r.id === sel ? '.on' : ''}${r.here ? '.here' : ''}${r.fell ? '.fell' : ''}${r.near ? '' : '.far'}${LABEL[r.id] ? `.${LABEL[r.id]}` : ''}`, {
          type: 'button', style: { left: `${p.x}%`, top: `${p.y}%`, '--gold': mix(Math.min(1, r.faith / 70)) },
          title: r.name, 'aria-label': `${r.name}, faith ${Math.round(r.faith)}`, onclick: () => { sel = r.id; sfx.play('click'); renderPins(); renderSide(); },
        }, h('i'), h('span', r.name)));
      }
    };
    let options = [];
    const renderSide = () => {
      const r = R[sel];
      options = orders(sel);
      clear(side);
      side.append(win(r.name.toUpperCase(), [
        h('p.dim', r.desc),
        h('div.war-row', h('span', 'Faith'), bar(r.faith / 100, { cls: 'gold' }), h('b', String(Math.round(r.faith)))),
        h('div.war-row', h('span', 'Watch'), bar(r.watch / 100, { cls: 'red' }), h('b', r.watch >= 55 ? 'Heavy' : r.watch >= 25 ? 'Some' : 'Little')),
        r.here ? h('p.hi', 'You’re here.') : null,
        h('div.opt-list', options.map((o, i) => h(`button.btn.opt${o.big ? '.war-big' : ''}`, { type: 'button', disabled: o.locked || null, onclick: () => done(o.id) },
          h('span.o1', `${i + 1} · ${o.label}`), h('span.oR'), h('span.o2', o.desc)))),
      ], { sub: r.city }));
    };
    const onKey = (e) => { const n = Number(e.key); if (n >= 1 && n <= options.length && !options[n - 1].locked && !document.querySelector('.modal-back')) { e.preventDefault(); done(options[n - 1].id); } };
    document.addEventListener('keydown', onKey);

    const need = model.need;
    const state = win('THE HOLY WAR', [
      h('div.war-row', h('span', 'The world'), bar(model.faith / 100, { cls: 'gold', mark: need.faith / 100 }), h('b', `${Math.round(model.faith)} / ${need.faith}`)),
      h(`p.war-danger${model.danger >= 65 ? '.down' : model.danger >= 45 ? '.warn' : '.dim'}`, `${model.dangerWord}.`),
      h('div.war-cols',
        h('div', h('div.pb-head', 'HOUSES'), model.falls.map((f) => h(`div${f.done ? '.war-done' : ''}`, `${f.done ? '✕' : '·'} ${f.name}`))),
        h('div', h('div.pb-head', 'THE CLOSEST'), model.judged.map((j) => h('div', { style: { color: j.how ? null : j.color } }, `${j.how ? '✓' : '·'} ${j.name}`, j.how ? h('span.dim', ` ${{ converted: 'with you', exile: 'exiled', prison: 'in prison', death: 'dead' }[j.how]}`) : null)))),
      h('p.dim', model.left <= 0 ? 'The last turn.' : `${model.left} turn${model.left === 1 ? '' : 's'} left.`),
    ]);
    stage.append(h('div.war', h('div.war-world', canvas, pins), h('div.war-bottom', state, side)));
    stage.scrollTop = 0;
    renderPins();
    renderSide();
    requestAnimationFrame(draw);
    for (const n of io.game.state.notices.splice(0)) toast(n.text, n.kind);
  });
}
