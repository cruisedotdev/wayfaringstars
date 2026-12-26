// Drives the game in headless Chrome, without installing anything (tools/smoke.py does it with Firefox).
//
//   node tools/chrome.mjs --night=fest --seed=3 --shot=out.png          a night from the deck, straight in, and a picture after --wait seconds (6)
//   node tools/chrome.mjs --night=fest --text                          the version in words
//   node tools/chrome.mjs --night=fest --script=walk.mjs               walk.mjs exports default async (page) => anything. It's printed.
//
//   import { open } from './chrome.mjs'; const page = await open({ night: 'fest', seed: 3 });
//   page.js(code)            runs it in the page (await works, and `return` gives the value back)
//   page.shot(file)          a PNG of the window
//   page.sleep(secs) · page.errors (everything that went wrong so far) · page.close()
//
// In the page: WFS.walk is the place she's in (cam, act, E …), and `done` is what the night came to, once it's over. Each run has a server, a port and a profile of its own, so
// a few of them can go side by side. gentle, calm, light ('low' | 'medium' | 'high') and nogl are options for open() and flags as well.
import { createServer } from 'node:http';
import { readFile, rm, mkdtemp, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname, resolve, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.ttf': 'font/ttf' };
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

const serve = () => new Promise((ok) => {
  const s = createServer(async (q, r) => {
    const f = normalize(join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    try { if (!f.startsWith(ROOT + sep)) throw 0; const b = await readFile(f.endsWith(sep) ? join(f, 'index.html') : f); r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end(); }
  }); s.listen(0, '127.0.0.1', () => ok(s));
});

export async function open({ night = null, seed = 1, spec = {}, text = false, gentle = false, calm = false, light = 'high', nogl = false, size = [1280, 800] } = {}) {
  const srv = await serve(); const dir = await mkdtemp(join(tmpdir(), 'wfs-chrome-')); const errors = [];
  const bin = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, `--window-size=${size}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', ...(nogl ? ['--disable-3d-apis'] : []), ...(calm ? ['--force-prefers-reduced-motion'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const base = await new Promise((ok, no) => { let b = ''; bin.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/[^/]+/); if (m) ok(m[0].replace('ws', 'http')); }); bin.on('exit', () => no(new Error(`Chrome didn't start: ${b.slice(0, 400)}`))); });
  const tab = (await (await fetch(`${base}/json`)).json()).find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
  let id = 0; const wait = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.description || a.value).join(' '));
  };
  const cmd = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
  const page = {
    errors, sleep, cmd,
    async js(code) { const r = await cmd('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async shot(file) { const { data } = await cmd('Page.captureScreenshot', { format: 'png' }); await writeFile(file, Buffer.from(data, 'base64')); return file; },
    async close() { const gone = bin.exitCode !== null ? null : new Promise((ok) => bin.once('exit', ok)); cmd('Browser.close').catch(() => {}); await Promise.race([gone, sleep(3)]); try { ws.close(); } catch { /* it's gone already */ } bin.kill(); bin.stderr.destroy(); bin.unref(); srv.close(); srv.closeAllConnections?.(); await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {}); },
  };
  try {
    await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/index.html` });
    for (let i = 0; i < 150 && !(await page.js('return !!window.WFS?.ready').catch(() => false)); i++) await sleep(0.1);
    await page.js(`WFS.test = true; document.body.dataset.light = ${JSON.stringify(light)}; document.body.classList.toggle('gentle', ${!!gentle});`);
    if (night) await page.js(`
      const { DECK } = await import('/js/ui/khan/deck/index.js');
      const stage = document.getElementById('stage'); stage.replaceChildren(); window.done = null; window.said = [];
      // Only as much of the game around it as a night asks for (webio.js).
      const io = { stage, app: WFS, game: null, story: null, renderTopbar() {}, record(...a) { window.said.push(a.map((x) => x?.textContent ?? String(x)).join(' ')); } };
      // What the event would've handed it, out of the save that starts right before one of these nights.
      const { DECK: nights } = await import('/js/content/paths/agnes_khan/horror/deck/index.js'); const { store, Game } = WFS.lib;
      const code = (await (await fetch('/tools/saves/khan/45-horror-festival.wfs')).text()).trim(); const state = await store.unpack(code); io.game = new Game(WFS.content, state); const ctx = io.game.ctx();
      const beat = nights.find((n) => n.id === 'khan.hor.' + ${JSON.stringify(night)}).beats(ctx).flat(9).find((b) => b?.widget === ${JSON.stringify(night)}); const own = typeof beat.spec === 'function' ? beat.spec(ctx) : beat.spec;
      DECK[${JSON.stringify(night)}][${text ? 1 : 0}](io, { ...own, seed: ${Number(seed)}, ...${JSON.stringify(spec)}, fallback: DECK[${JSON.stringify(night)}][1] }).then((r) => { window.done = { res: r }; }, (e) => { console.error(e); window.done = { error: String(e) }; });`);
    return page;
  } catch (e) { await page.close(); throw e; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = Object.fromEntries(process.argv.slice(2).filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
  const page = await open({ ...a, seed: a.seed ?? 1, size: a.size ? a.size.split(',').map(Number) : undefined }); let code = 0;
  try {
    if (a.script) console.log(JSON.stringify(await (await import(pathToFileURL(resolve(a.script)).href)).default(page), null, 1));
    else await sleep(Number(a.wait || 6));
    if (a.shot) console.log(await page.shot(resolve(a.shot)));
  } catch (e) { console.error(e); code = 1; }
  if (page.errors.length) { console.error(page.errors.slice(0, 10).join('\n')); code = 1; }
  await page.close(); process.exit(code);
}
