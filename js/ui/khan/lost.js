// What the game's own windows lose, one thing after another, on the way to the last night (docs/khan/HORROR7.md):
// the date first, and near the end the word on the button. Nothing stops working, and a screen reader still gets
// all of it. A normal day puts everything back until the next night.
//
//   lost.night(n)            what's gone by tonight (0: nothing is)        lost.topbar(io, bar)   lost.stop()
//
// It's only a list on the page's body (data-lost), and the rest is in css/style.css. Not in Gentler horror.
const FROM = { date: 5, keys: 6, name: 7, lines: 8, me: 9, brand: 10, next: 11, who: 13 };
let gone = [];
export const lost = {
  night(n) {
    gone = n && !document.body.classList.contains('gentle') ? Object.keys(FROM).filter((k) => n >= FROM[k]) : [];
    if (gone.length) document.body.dataset.lost = gone.join(' '); else delete document.body.dataset.lost;
  },
  topbar(io, bar) {
    const when = bar.querySelector('.when'); if (!when || !gone.includes('date')) return;
    const all = when.textContent; when.textContent = gone.includes('name') ? ' ' : io.game.state.name; when.setAttribute('aria-label', all);
  },
  has: (k) => gone.includes(k),
  stop() { lost.night(0); },
};
