// Round-trip test for the editor's script grammar (js/editor/script.js) over every canon scene.
// Run: node tools/script-roundtrip.mjs [--show=eventId]
import { buildContent } from '../js/content/index.js';
import { beatsToScript, scriptToBeats, normalizeBeats } from '../js/editor/script.js';

const hasFn = (x) => typeof x === 'function' || (x && typeof x === 'object' && Object.values(x).some(hasFn));
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

const c = buildContent();
const show = process.argv.find((a) => a.startsWith('--show='))?.slice(7);
const all = [...c.events, ...Object.values(c.paths).flatMap((p) => p.endings || [])];
let ok = 0, skipped = 0, bad = 0;
for (const ev of all) {
  if (!Array.isArray(ev.beats) || hasFn(ev.beats)) { skipped++; continue; }
  const text = beatsToScript(ev.beats);
  const back = scriptToBeats(text);
  const text2 = beatsToScript(back.beats);
  if (show === ev.id) console.log(text);
  if (back.errors.length || !same(back.beats, normalizeBeats(ev.beats)) || text2 !== text) {
    bad++;
    if (bad <= 5) {
      console.log(`✖ ${ev.id}`, back.errors.slice(0, 3));
      if (!back.errors.length) {
        const a = JSON.stringify(canon(normalizeBeats(ev.beats))), b = JSON.stringify(canon(back.beats));
        let k = 0; while (a[k] === b[k]) k++;
        console.log('   want …' + a.slice(Math.max(0, k - 80), k + 80));
        console.log('   got  …' + b.slice(Math.max(0, k - 80), k + 80));
      }
    }
  } else ok++;
}
console.log(`${ok} scenes round-trip, ${bad} don't, ${skipped} skipped (code in them).`);
process.exitCode = bad ? 1 : 0;
