// Opens every night in the deck (Agnes Khan's horror) in each of its versions, and says which of them had an error or never started.
//   node tools/nights.mjs [--only=fest,tank] [--jobs=4] [--seeds=1,2] [--secs=4] [--shots=folder]
// It doesn't play them. It's for finding out whether one's broken, and it takes about a minute.
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { open } from './chrome.mjs';
import { DECK } from '../js/content/paths/agnes_khan/horror/deck/index.js';

const a = Object.fromEntries(process.argv.slice(2).map((x) => { const [k, ...v] = x.replace(/^--/, '').split('='); return [k, v.join('=')]; }));
const ids = (a.only ? a.only.split(',') : DECK.map((n) => n.id.replace('khan.hor.', ''))); const seeds = (a.seeds || '1').split(',').map(Number); const secs = Number(a.secs || 4); if (a.shots) mkdirSync(a.shots, { recursive: true });
const WAYS = { high: {}, medium: { light: 'medium' }, low: { light: 'low' }, gentle: { gentle: true }, calm: { calm: true }, words: { text: true }, nogl: { nogl: true } };
const list = ids.flatMap((night) => seeds.flatMap((seed) => Object.entries(WAYS).map(([way, o]) => ({ night, seed, way, o })))); let bad = 0; const t0 = Date.now();
const one = async ({ night, seed, way, o }) => {
  let page; const say = (t) => { bad++; console.log(`  BAD ${night} ${way} (seed ${seed}): ${t}`); };
  try {
    page = await open({ night, seed, ...o }); await page.sleep(secs); const r = await page.js(`return { done: window.done, words: document.getElementById('stage').innerText.trim().length, cv: !!document.querySelector('canvas.k3-cv') }`);
    if (page.errors.length) say(page.errors[0].split('\n').slice(0, 2).join(' ')); else if (r.done?.error) say(r.done.error); else if (r.done) say('it was over right away'); else if (way === 'words' || way === 'nogl' ? !r.words : !r.cv) say('there’s nothing there');
    if (a.shots) await page.shot(resolve(join(a.shots, `${night}-${seed}-${way}.png`)));
  } catch (e) { say(String(e.message || e).split('\n')[0]); } finally { await page?.close(); }
};
await Promise.all(Array.from({ length: Number(a.jobs || 4) }, async () => { while (list.length) await one(list.shift()); }));
console.log(bad ? `${bad} went wrong.` : 'OK.', `${Math.round((Date.now() - t0) / 1000)} seconds.`); process.exit(bad ? 1 : 0);
