// Boot: make sure the browser runs the current files. ES modules and the stylesheet come out of
// the HTTP cache, and a server that sends no cache headers lets the browser keep using an old copy
// of one file while it fetches a new copy of another. After an update the game could then run half
// old code and half new code (new `!!` captions drawn by the old engine, for instance).
// So before the game loads, walk the import graph from main.js and revalidate every module and the
// stylesheet with a conditional request (unchanged files come back 304, so it's cheap), then load.
const seen = new Set();
const IMPORT = /(?:^|[\s;])(?:import|export)\s[^'"`;]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|(?:^|[\s;])import\s*['"](\.{1,2}\/[^'"]+)['"]/gm;

async function walk(url) {
  if (seen.has(url)) return;
  seen.add(url);
  let src;
  try {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) return;
    src = await res.text();
  } catch { return; }
  await Promise.all([...src.matchAll(IMPORT)].map((m) => walk(new URL(m[1] || m[2], url).href)));
}

const css = new URL('../css/style.css', import.meta.url).href;
try { await Promise.all([walk(new URL('./main.js', import.meta.url).href), fetch(css, { cache: 'no-cache' })]); } catch { /* play with whatever we have */ }
await new Promise((done) => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: css, onload: done, onerror: done });
  document.head.append(link);
});
await import('./main.js');
