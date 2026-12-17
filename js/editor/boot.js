// Editor boot: the same revalidation as js/boot.js (every module and stylesheet checked with a
// conditional request before anything runs), then js/editor/main.js.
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

const sheets = ['../../css/style.css', '../../css/editor.css'].map((p) => new URL(p, import.meta.url).href);
try { await Promise.all([walk(new URL('./main.js', import.meta.url).href), ...sheets.map((s) => fetch(s, { cache: 'no-cache' }))]); } catch { /* go with what we have */ }
await Promise.all(sheets.map((href) => new Promise((done) => {
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: done, onerror: done });
  document.head.append(link);
})));
await import('./main.js');
