// Path select: a wall of records. Each path is an LP in its sleeve (designs in content/records.js),
// standing on a ledge under its own little light.
//
// The records are set on the ledge one after another when the screen opens. Hovering one (or
// focusing it) lifts it off the ledge, and its title shows on the wall underneath; its neighbours
// shuffle aside and the rest dim. A click pulls it off the wall and carries it to the deck on the
// left while the rest of the wall drops down to a short shelf along the bottom. The disc slides out
// of its sleeve, rolling as it comes, spins up, and the theme plays, winding up to speed with it.
// The path's outline comes in on the right.
//
// ✕, Escape, or a click on its empty place on the shelf puts it back: the disc slows to a stop and
// the song winds down with it, the disc slides home and the record flies back to the wall. A click
// on another record on the shelf swaps them. Clicking the record on the deck pauses it.
// Calm mode and reduced motion keep the music and drop the motion.
import { h, clear, win, btn, esc, modalOpen } from './dom.js';
import { codex } from './store.js';
import { sfx } from './sfx.js';
import { isKey, keyName } from './keys.js';
import { music } from './music.js';
import { haunt } from './khan/haunt.js';

const SPIN = 3600;   // ms per turn at full speed (slow on purpose; a real LP turns in 1.8 s)
const G = -0.3;      // the space between records, as a fraction of a record's width: each overlaps the last by 30%
const LIFT = 0.24;   // how far a hovered record lifts, as a fraction of its height (also each slot's headroom)
const DECK_W = 1.58;
const DISC_GAP = 0.45; // the gap before the first disc, as a fraction of a record's width // the deck's width, in records: the sleeve plus the disc that sticks out of it

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// An animation's end, whether it finished or was cancelled, with a timer in case frames stop.
const done = (anim) => new Promise((r) => {
  let over = false;
  const end = () => { if (!over) { over = true; r(); } };
  anim.finished.then(end, end);
  const t = anim.effect?.getTiming?.();
  setTimeout(end, ((t?.duration || 0) + (t?.delay || 0)) + 400);
});

// ── drawing ──
// The sleeve: one flat colour and one big symbol. The stroke in the symbol's own colour
// thickens it past what the font's bold gives.
function sleeveSvg(d) {
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect width="100" height="100" fill="${d.bg}"/>
    <text x="50" y="51" font-size="76" fill="${d.ink}" stroke="${d.ink}" stroke-width="0.4" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central" class="sym">${esc(d.sym)}</text>
  </svg>`;
}

// The label in the middle of the disc: plain paper, a black ring round its edge, the hole.
function labelSvg(d) {
  const [paper, ink] = d.label;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill="${paper}"/>
    <circle cx="50" cy="50" r="43.75" fill="none" stroke="${ink}" stroke-width="6"/>
    <circle cx="50" cy="50" r="3" fill="#050505"/>
  </svg>`;
}

function plainRecord(i, name) {
  return { cast: null, song: null, bg: '#efede6', ink: '#111111', sym: name[0], label: ['#efede6', '#111111'] };
}

// Strengths from a racer's aptitudes, in the dossier's words: "Medium–Long, Turf".
const DISTS = ['sprint', 'mile', 'medium', 'long'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function strengths(apt) {
  if (!apt) return null;
  const good = (k) => apt[k] === 'A' || apt[k] === 'S';
  const d = DISTS.filter(good);
  const run = d.length > 1 && DISTS.indexOf(d[d.length - 1]) - DISTS.indexOf(d[0]) === d.length - 1;
  const dist = run ? `${cap(d[0])}–${cap(d[d.length - 1])}` : d.map(cap).join(', ');
  const surf = ['turf', 'dirt'].filter(good).map(cap).join(', ');
  return [dist, surf].filter(Boolean).join(', ');
}

// `discs`: [{ entry (ui/shelf.js discEntry), record (its compiled sleeve, song as a blob URL) }].
// They stand after the canon records, past a gap with a thin divider on the same ledge.
export function recordWall(app, { back, pickSlot, pickDifficulty, discs = [] }) {
  const stage = document.getElementById('stage');
  clear(stage);
  const C = app.content;
  const reduce = () => !!(app.settings.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const T = (ms) => (reduce() ? 1 : ms);

  const canon = C.pathList.map((p) => ({ p, full: C.paths[p.id] || p, sealed: !!p.sealed, d: C.records?.[p.id] }));
  const fromDiscs = discs.map(({ entry, record }) => ({ p: { id: entry.id }, full: entry, sealed: false, d: record, disc: entry }));
  const items = [...canon, ...fromDiscs].map((x, i) => ({
    ...x, i,
    d: x.d || plainRecord(i, x.full.name),
    tilt: (((i * 7919) % 13) / 13 - 0.5) * 1.6,   // hand-placed, a little crooked
    spin: null, spinRamp: 0, tok: 0,
  }));

  // ── the page ──
  const head = h('div.rs-head',
    h('div.row', btn('← BACK', () => leave(), { cls: 'small' })),
    h('h2', 'Pick a record.'),
    h('p.lede', 'Did you know? Voyager 1 travels among other wayfaring stars with a disc containing humanity’s story, called the golden record.'));
  const row = h('div.rs-row');
  const wall = h('div.rs-wall', row);
  const deck = h('div.rs-deck', { title: 'Pause / play' });
  const npBtn = btn('❚❚', () => togglePlay(), { cls: 'small np-btn', title: 'Pause / play' });
  const npTitle = h('span.np-title');
  const npTime = h('span.np-time');
  const vu = h('canvas.np-vu', { width: 60, height: 14, 'aria-hidden': 'true' });
  const npBar = h('i');
  const np = h('div.rs-np', npBtn, h('div.np-meta', h('span.np-side', 'A1'), npTitle, npTime), vu, h('div.np-prog', npBar));
  const info = h('div.rs-info', { 'aria-live': 'polite' });
  const main = h('div.rs-main', h('div.rs-deckcol', deck, np), info);
  const fly = h('div.rs-fly');
  const root = h('div.rsel', head, main, wall, fly);

  for (const it of items) {
    it.spinEl = h('div.rec-spin', h('div.rec-vinyl'), h('div.rec-label', { html: labelSvg(it.d) }));
    it.rec = h('div.rec',
      h('div.rec-body',
        h('div.rec-disc', h('div.rec-roll', it.spinEl), h('div.rec-sheen')),
        h('div.rec-sleeve', { html: sleeveSvg(it.d) }, h('i.rec-gloss'))));
    it.plac = h('div.rs-plac', h('span', it.full.title));
    it.slot = h('div.rs-slot', {
      tabindex: 0, role: 'button', 'data-sfx': 'none',
      'aria-label': `${it.full.title}, ${it.full.name}.${it.sealed ? ' Sealed.' : ''}`,
      style: { '--rot0': `${it.tilt.toFixed(2)}deg`, '--k': it.i },
      onpointerenter: (e) => { if (e.pointerType !== 'touch') hot(it, true); },
      onpointerleave: () => hot(it, false),
      onpointermove: (e) => tilt(it, e),
      onfocus: () => hot(it, true),
      onblur: () => hot(it, false),
      onclick: () => choose(it),
      onkeydown: (e) => slotKey(e, it),
    }, h('div.rs-lamp'), it.plac, h('div.rs-ghost'), it.rec, h('div.rs-lip'));
    if (it.disc && it.i === canon.length) it.slot.classList.add('disc-first');
    row.append(it.slot);
  }
  stage.append(root);
  haunt.wall(items);

  // ── layout: sizes in CSS variables, set from the space there is ──
  const isOpen = () => root.classList.contains('open');
  function layout() {
    const W = root.clientWidth, H = root.clientHeight;
    if (!W || !H) return;
    const n = items.length;
    const narrow = W < 760;
    const hb = head.offsetTop + head.offsetHeight;
    const wide = Math.min(W, 1720) - 56;
    if (!isOpen()) {
      const per = narrow ? Math.min(n, 3) : n;
      const rows = Math.ceil(n / per);
      const availH = H - hb - 30;
      let rs = Math.min(250, wide / (per + (per - 1) * G), (availH * 0.9) / (rows * (1 + LIFT) + (rows - 1) * 0.12));
      rs = Math.max(48, Math.floor(rs));
      root.style.setProperty('--rs', `${rs}px`);
      row.style.maxWidth = `${Math.ceil(per * rs + (per - 1) * rs * G + (discs.length ? rs * DISC_GAP : 0)) + 2}px`;
      const wallH = rows * rs * (1 + LIFT) + (rows - 1) * rs * 0.12;
      wall.style.top = `${Math.round(hb + Math.max(6, (availH - wallH) / 2))}px`;
    } else {
      const rd = Math.floor(Math.max(34, Math.min(74, wide / (n + (n - 1) * G), H * 0.095)));
      root.style.setProperty('--rs', `${rd}px`);
      row.style.maxWidth = 'none';
      const wallTop = Math.round(H - rd * (1 + LIFT) - 20);
      wall.style.top = `${wallTop}px`;
      const mt = hb + 6;
      const mb = H - wallTop + 10;
      main.style.top = `${mt}px`;
      main.style.bottom = `${mb}px`;
      const mainH = H - mt - mb;
      const ds = narrow ? Math.min(W * 0.52, mainH * 0.42) : Math.min(420, mainH - 70, ((W - 90) * 0.5) / DECK_W);
      root.style.setProperty('--ds', `${Math.floor(Math.max(110, ds))}px`);
    }
  }
  layout();
  const ro = new ResizeObserver(() => layout());
  ro.observe(root);

  // ── arriving: each record is set on the ledge in turn ──
  if (!reduce()) {
    const drop = -0.34 * (parseFloat(root.style.getPropertyValue('--rs')) || 150);
    items.forEach((it, k) => {
      const at = 180 + k * 90;
      it.rec.firstChild.animate([
        { transform: `translateY(${drop}px) rotate(${k % 2 ? 3 : -3}deg)`, opacity: 0 },
        { transform: 'translateY(2px) rotate(0deg)', opacity: 1, offset: 0.72 },
        { transform: 'none', opacity: 1 },
      ], { duration: 520, delay: at, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' });
      setTimeout(() => { if (root.isConnected) sfx.play('tock', { gap: 20 }); }, at + 380);
    });
  }

  // ── hover / focus ──
  let hotIt = null;
  const untilt = (it) => { for (const v of ['--tx', '--ty', '--gx']) it.rec.style.removeProperty(v); };
  function hot(it, on) {
    if (on) {
      if (hotIt === it) return;
      if (hotIt) hot(hotIt, false);
      hotIt = it;
      it.slot.classList.add('hot');
      if (it === cur) return;   // its empty place on the shelf: just the title
      items[it.i - 1]?.slot.classList.add('nl');
      items[it.i + 1]?.slot.classList.add('nr');
      row.classList.add('hovering');
      sfx.play('sleeve', { gap: 60 });
    } else {
      if (hotIt !== it) return;
      hotIt = null;
      it.slot.classList.remove('hot');
      items[it.i - 1]?.slot.classList.remove('nl');
      items[it.i + 1]?.slot.classList.remove('nr');
      row.classList.remove('hovering');
      untilt(it);
    }
  }
  // The record under the cursor tips toward it a little, and the light on its shrink-wrap follows.
  function tilt(it, e) {
    if (reduce() || hotIt !== it || it === cur) return;
    const r = it.slot.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    it.rec.style.setProperty('--ty', `${(x * 12).toFixed(2)}deg`);
    it.rec.style.setProperty('--tx', `${(-y * 9).toFixed(2)}deg`);
    it.rec.style.setProperty('--gx', `${(50 + x * 90).toFixed(1)}%`);
  }
  deck.addEventListener('pointermove', (e) => {
    if (reduce() || !cur || cur.rec.parentElement !== deck) return;
    const r = cur.rec.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) { untilt(cur); return; }
    cur.rec.style.setProperty('--ty', `${(x * 6).toFixed(2)}deg`);
    cur.rec.style.setProperty('--tx', `${(-y * 5).toFixed(2)}deg`);
    cur.rec.style.setProperty('--gx', `${(50 + x * 90).toFixed(1)}%`);
  });
  deck.addEventListener('pointerleave', () => { if (cur) untilt(cur); });

  function slotKey(e, it) {
    if (isKey(e, 'wallPick')) { e.preventDefault(); e.stopPropagation(); choose(it); return; }
    const k = isKey(e, 'wallNext') ? 1 : isKey(e, 'wallPrev') ? -1 : 0;
    if (k) { e.preventDefault(); items[(it.i + k + items.length) % items.length].slot.focus(); }
  }

  // ── one move at a time: a click during an animation waits its turn (only the latest is kept) ──
  let busy = false;
  let pending = null;
  async function request(fn) {
    if (busy) { pending = fn; return; }
    busy = true;
    try { await fn(); } catch (e) { console.error(e); }
    while (pending && root.isConnected) {
      const f = pending;
      pending = null;
      try { await f(); } catch (e) { console.error(e); }
    }
    busy = false;
  }

  let cur = null;
  let playing = false;
  const gone = () => !root.isConnected;   // left the screen mid-move: stop where we are

  function choose(it) {
    if (modalOpen() || !root.isConnected) return;
    if (it === cur) { if (!busy) request(() => putBack()); return; }
    if (it.d.song) music.prime(it.d.song);
    request(async () => {
      if (cur === it) return;
      if (cur) await putBack({ swap: true });
      await pullOut(it);
    });
  }

  // FLIP: `el` is already where it ends up; play it in from the `first` rect along an arc.
  function flight(el, first, { dur = 820, arc = 70, rot = 0, spin = -4, end = 0, last = el.getBoundingClientRect() } = {}) {
    const dx = first.left + first.width / 2 - (last.left + last.width / 2);
    const dy = first.top + first.height / 2 - (last.top + last.height / 2);
    const s = first.width / last.width;
    el.classList.add('flying');
    const a = el.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(${rot}deg)`, easing: 'cubic-bezier(.45,.05,.55,.95)' },
      { transform: `translate(${dx * 0.48}px, ${dy * 0.5 - arc}px) scale(${((s + 1) / 2) * 1.05}) rotate(${spin}deg)`, offset: 0.46, easing: 'cubic-bezier(.25,.6,.3,1)' },
      { transform: `translate(0px, 0px) scale(1.025) rotate(${end + 0.7}deg)`, offset: 0.86, easing: 'ease-out' },
      { transform: `rotate(${end}deg)` },
    ], { duration: T(dur) });
    return done(a).then(() => el.classList.remove('flying'));
  }

  // The rest of the wall moves between the middle of the screen and the shelf at the bottom.
  function moveRow(first) {
    const last = row.getBoundingClientRect();
    if (reduce() || !first.width || !last.width) return;
    root.classList.add('moving');
    const s = first.width / last.width;
    const sameShape = Math.abs(first.height / last.height - s) < 0.04;
    const anim = sameShape
      ? [{ transform: `translate(${first.left - last.left}px, ${first.top - last.top}px) scale(${s})` }, { transform: 'none' }]
      : [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }];
    done(row.animate(anim, { duration: 760, easing: 'cubic-bezier(.3,.7,.2,1)' })).then(() => root.classList.remove('moving'));
  }

  // ── out: off the wall, onto the deck; the disc comes out and plays ──
  async function pullOut(it) {
    const tok = ++it.tok;
    const wasOpen = isOpen();
    if (hotIt) hot(hotIt, false);
    cur = it;
    sfx.play('pull');
    it.slot.classList.add('picked');
    row.classList.add('picking');
    await wait(T(170));
    const first = it.rec.getBoundingClientRect();
    const rowFirst = row.getBoundingClientRect();
    root.classList.add('open');
    layout();
    row.classList.remove('picking');
    it.slot.classList.remove('picked');
    it.slot.classList.add('empty');
    if (!wasOpen) moveRow(rowFirst);
    deck.classList.add('lit');
    // Fly on the top layer to the deck's corner, then settle onto the deck.
    const dr = deck.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const last = { left: dr.left, top: dr.top, width: dr.height, height: dr.height };
    Object.assign(it.rec.style, { left: `${last.left - box.left}px`, top: `${last.top - box.top}px`, width: `${last.width}px`, height: `${last.height}px` });
    fly.append(it.rec);
    await flight(it.rec, first, { rot: it.tilt, arc: Math.min(90, first.height * 0.45), last });
    for (const k of ['left', 'top', 'width', 'height']) it.rec.style.removeProperty(k);
    deck.append(it.rec);
    if (tok !== it.tok || gone()) return;
    sfx.play('tock');
    // The disc slides out of the sleeve, rolling as it goes. (Read layout first: some browsers
    // drop a moved element's old style, and then the slide wouldn't animate.)
    void it.rec.offsetWidth;
    it.rec.classList.add('out');
    sfx.play('slideOut');
    showInfo(it);
    await wait(T(1000));
    if (tok !== it.tok || cur !== it || gone()) return;
    np.classList.add('on');
    npTitle.textContent = it.full.title;
    startDeck(it, { restart: true });   // not awaited: it can be paused or put back while it spins up
  }

  // Spin the record up (and the song with it), or let it run down.
  function spinTo(it, to, ms) {
    if (!it.spin) {
      it.spin = it.spinEl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: SPIN, iterations: Infinity });
      it.spin.playbackRate = 0;
    }
    if (reduce()) { it.spin.playbackRate = 0; return Promise.resolve(); }
    const from = it.spin.playbackRate;
    const id = ++it.spinRamp;
    const t0 = performance.now();
    return new Promise((res) => {
      const step = () => {
        if (id !== it.spinRamp) { res(); return; }
        const t = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
        const e = to > from ? 1 - (1 - t) ** 2 : 1 - (1 - t) ** 1.6;
        it.spin.playbackRate = from + (to - from) * e;
        if (t < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
      setTimeout(() => { if (id === it.spinRamp) { it.spin.playbackRate = to; it.spinRamp++; res(); } }, ms + 500);
    });
  }

  async function startDeck(it, { restart = false } = {}) {
    if (gone()) return;
    playing = true;
    npBtn.textContent = '❚❚';
    sfx.play('needle');
    if (it.d.song) {
      music.play(it.d.song, { restart, windUp: 1.4, from: 0.58 }).then((ok) => {
        // The browser wouldn't play it without a click of its own: show it paused.
        if (!ok && cur === it && playing && !music.playing) { playing = false; npBtn.textContent = '▶'; spinTo(it, 0, 600); }
      });
    }
    await spinTo(it, 1, 1400);
  }

  function stopDeck(it, secs) {
    playing = false;
    npBtn.textContent = '▶';
    music.windDown(secs);
    return spinTo(it, 0, secs * 1000);
  }

  function togglePlay() {
    if (!cur || busy || !cur.rec.classList.contains('out')) return;
    if (playing) { sfx.play('needleUp'); stopDeck(cur, 0.8); }
    else startDeck(cur);
  }
  deck.addEventListener('click', togglePlay);

  // ── back: the disc stops and slides home, the record goes back on the wall ──
  async function putBack({ swap = false } = {}) {
    const it = cur;
    if (!it) return;
    const tok = ++it.tok;
    hideInfo();
    if (playing) sfx.play('needleUp');
    await stopDeck(it, swap ? 0.55 : 0.85);
    it.rec.classList.remove('out');
    if (!reduce()) sfx.play('slideIn');
    await wait(T(swap ? 560 : 760));
    if (tok !== it.tok || gone()) return;
    deck.classList.remove('lit');
    np.classList.remove('on');
    untilt(it);
    const first = it.rec.getBoundingClientRect();
    const rowFirst = row.getBoundingClientRect();
    if (!swap) { root.classList.remove('open'); layout(); }
    // Where it lands: standing on the ledge in its slot. Fly it there on the top layer, because
    // the shelf is moving too.
    if (!swap) moveRow(rowFirst);
    const sr = it.slot.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const last = { left: sr.left, top: sr.bottom - sr.width, width: sr.width, height: sr.width };
    Object.assign(it.rec.style, { left: `${last.left - box.left}px`, top: `${last.top - box.top}px`, width: `${last.width}px`, height: `${last.height}px` });
    fly.append(it.rec);
    cur = null;
    await flight(it.rec, first, { dur: swap ? 620 : 760, arc: swap ? 40 : 60, rot: 0, spin: 3, end: it.tilt, last });
    for (const k of ['left', 'top', 'width', 'height']) it.rec.style.removeProperty(k);
    it.slot.insertBefore(it.rec, it.slot.querySelector('.rs-lip'));
    it.slot.classList.remove('empty');
    sfx.play('tock');
  }

  // ── the outline on the right ──
  function showInfo(it) {
    const panel = buildInfo(it);
    clear(info).append(panel);
    panel.querySelectorAll('.ri-step').forEach((el, k) => el.style.setProperty('--k', k));
    const name = panel.querySelector('.ri-name');
    if (reduce()) { name.textContent = it.full.name; return; }
    const text = it.full.name;
    let n = 0;
    const tick = () => {
      if (!name.isConnected) return;
      n++;
      name.textContent = text.slice(0, n);
      name.dataset.caret = n < text.length ? '1' : '';
      if (n % 2) sfx.play('type', { gap: 10 });
      if (n < text.length) setTimeout(tick, 38);
    };
    setTimeout(tick, 220);
  }
  function hideInfo() {
    const old = info.firstChild;
    if (!old) return;
    old.classList.add('leaving');
    setTimeout(() => old.remove(), T(280));
  }

  function buildInfo(it) {
    const { p, full, sealed, d } = it;
    const house = C.houses[full.house];
    const step = (el) => { el.classList.add('ri-step'); return el; };
    if (it.disc) {
      const seen = Object.keys(codex()[p.id] || {}).length;
      return win('DISC', [
        h('div.ri-name', { 'aria-label': full.name }),
        step(h('div.ri-title', full.title)),
        step(h('div.dim', `${full.discTitle} · by ${full.author || 'unknown'} · version ${full.version || '?'}`)),
        full.blurb.map((b) => step(h('p', b))),
        full.warning ? step(win('CONTENT NOTE', h('p', full.warning), { cls: 'dashed' })) : null,
        full.dossier.length ? step(h('dl.dossier', full.dossier.map(([k, v]) => [h('dt', k), h('dd', v)]))) : null,
        step(h('div.dim.ri-found', `Endings found: ${seen} / ${full.endings.length}`)),
        step(h('div.ri-actions', btn('BEGIN', () => begin(it), { cls: 'on pixel' }))),
      ], { cls: 'ri', tools: btn('✕', () => { if (!busy) request(() => putBack()); }, { cls: 'small', title: `Put it back${keyName('back') ? ` (${keyName('back')})` : ''}` }) });
    }
    const close = btn('✕', () => { if (!busy) request(() => putBack()); }, { cls: 'small', title: `Put it back${keyName('back') ? ` (${keyName('back')})` : ''}` });
    const top = [
      h('div.ri-name', { 'aria-label': full.name }),
      step(h('div.ri-title', full.title)),
    ];
    if (!sealed) {
      const seen = Object.keys(codex()[p.id] || {}).length;
      return win(house?.short?.toUpperCase() || 'PATH', [
        top,
        full.blurb.map((b) => step(h('p', b))),
        full.warning ? step(win('CONTENT NOTE', h('p', full.warning, ' Romance is non-explicit. Some scenes are intense, but nothing is graphic.'), { cls: 'dashed' })) : null,
        step(h('dl.dossier', (full.dossier || []).map(([k, v]) => [h('dt', k), h('dd', v)]))),
        step(h('div.dim.ri-found', `Endings found: ${seen} / ${full.endings.length}`)),
        step(h('div.ri-actions', btn('BEGIN', () => begin(it), { cls: 'on pixel' }))),
      ], { cls: 'ri', tools: close });
    }
    const c = C.cast[d.cast] || {};
    const r = c.racer;
    const dossier = [
      ['House', house?.name || '—'],
      r?.style ? ['Style', C.styles[r.style]?.name || r.style] : null,
      r?.apt ? ['Strengths', strengths(r.apt)] : null,
      ['Status', 'Sealed'],
    ].filter(Boolean);
    return win(house?.short?.toUpperCase() || 'PATH', [
      top,
      (d.bio || c.bio) ? step(h('p', d.bio || c.bio)) : null,
      step(h('dl.dossier', dossier.map(([k, v]) => [h('dt', k), h('dd', v)]))),
      step(h('p.dim.ri-later', 'Coming in a later chapter.')),
    ], { cls: 'ri sealed', sub: 'SEALED', tools: close });
  }

  async function begin(it) {
    const slot = await pickSlot(app, 'Start in which slot?');
    if (!slot || cur !== it || !root.isConnected) return;
    const difficulty = pickDifficulty ? await pickDifficulty(app) : 'standard';
    if (!difficulty || cur !== it || !root.isConnected) return;
    music.fadeOut(1.8);
    app.startNew(it.p.id, slot, { difficulty });
  }

  function leave() {
    music.fadeOut(0.7);
    back();
  }

  // ── Escape, the meter, and tidying up once the screen is gone ──
  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (modalOpen()) return;
    if (isKey(e, 'back') && cur && !busy) { e.preventDefault(); request(() => putBack()); }
  };
  document.addEventListener('keydown', onKey);

  const bins = new Uint8Array(128);
  const vg = vu.getContext('2d');
  let lastNp = 0;
  const fmt = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––');
  const frame = (now) => {
    if (!root.isConnected) {
      ro.disconnect();
      document.removeEventListener('keydown', onKey);
      if (music.track && items.some((it) => it.d.song === music.track)) music.fadeOut(1.2);
      return;
    }
    if (np.classList.contains('on')) {
      // Twelve bars, low to high, from the song itself.
      vg.clearRect(0, 0, vu.width, vu.height);
      const have = music.playing && music.levels(bins);
      for (let b = 0; b < 12; b++) {
        const lo = Math.floor(1.5 * 1.42 ** b), hi = Math.max(lo + 1, Math.floor(1.5 * 1.42 ** (b + 1)));
        let v = 0;
        if (have) { for (let k = lo; k < hi && k < bins.length; k++) v = Math.max(v, bins[k]); }
        const hgt = have ? Math.max(1, Math.round((v / 255) ** 1.4 * vu.height)) : 1;
        vg.fillStyle = b > 8 ? '#8c8c8c' : '#e8e8e8';
        vg.fillRect(b * 5, vu.height - hgt, 4, hgt);
      }
      if (now - lastNp > 250) {
        lastNp = now;
        const t = music.time;
        npTime.textContent = t ? `${fmt(t.at)} / ${fmt(t.of)}` : '';
        npBar.style.width = t && t.of ? `${((t.at / t.of) * 100).toFixed(2)}%` : '0%';
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
