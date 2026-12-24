#!/usr/bin/env python3
"""Browser smoke test: headless Firefox over raw Marionette (no selenium here).

Serves the repo, opens a page, starts a game and clicks through it at random for a while,
collecting uncaught errors, console.error calls and crash screens.

  python3 tools/smoke.py                       # canon: index.html, ~90 s of random clicking
  python3 tools/smoke.py --secs=30 --page=editor.html --script=path/to/check.js
  python3 tools/smoke.py --shot=/tmp/x.png     # screenshot at the end
  --stimeout=120: the --script's time limit in seconds (30 by default)

--script runs a JS file in the page (async: it gets `done` as arguments[0]; call done(result)).
"""
import json, os, socket, subprocess, sys, tempfile, time, shutil, http.server, threading, functools, base64

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = dict(a[2:].split('=', 1) if '=' in a else (a[2:], '1') for a in sys.argv[1:] if a.startswith('--'))
SECS = float(args.get('secs', 90))
PAGE = args.get('page', 'index.html')
HTTP_PORT = int(args.get('port', 8765))
MPORT = int(args.get('mport', 2829))


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def serve():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', HTTP_PORT), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


class Marionette:
    def __init__(self, port):
        for _ in range(100):
            try:
                self.s = socket.create_connection(('127.0.0.1', port)); break
            except OSError: time.sleep(0.2)
        else: raise SystemExit('no marionette')
        self.id = 0; self._read()

    def _read(self):
        buf = b''
        while b':' not in buf: buf += self.s.recv(1)
        n, rest = buf.split(b':', 1); n = int(n)
        while len(rest) < n: rest += self.s.recv(n - len(rest))
        return json.loads(rest)

    def cmd(self, name, params=None):
        self.id += 1
        msg = json.dumps([0, self.id, name, params or {}]).encode()
        self.s.sendall(str(len(msg)).encode() + b':' + msg)
        r = self._read()
        if r[2]: raise RuntimeError(f'{name}: {r[2]}')
        return r[3]

    def js(self, script, args=None, asy=False):
        name = 'WebDriver:ExecuteAsyncScript' if asy else 'WebDriver:ExecuteScript'
        return self.cmd(name, {'script': script, 'args': args or [], 'scriptTimeout': 600000}).get('value')


HOOK = r"""
if (!window.__errs) {
  window.__errs = [];
  window.addEventListener('error', (e) => window.__errs.push('error: ' + (e.error?.stack || e.message)));
  window.addEventListener('unhandledrejection', (e) => window.__errs.push('rejection: ' + (e.reason?.stack || e.reason)));
  const ce = console.error.bind(console);
  console.error = (...a) => { window.__errs.push('console.error: ' + a.map((x) => x?.stack || String(x)).join(' ')); ce(...a); };
}
"""

CLICKER = r"""
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// (Khan's ninth night shows one that's only pretending: ui/khan/wrong.js crash.)
if (/SOMETHING BROKE/.test(document.body.innerText) && !document.querySelector('[data-pretend]')) return 'CRASH: ' + (document.querySelector('textarea')?.value || '');
const SKIPPY = /^(SKIP|AUTO|LOG|SAVE|OPTIONS|MENU|Return|Copy code|Download file|EXPORT|IMPORT|SETTINGS|CODEX|DELETE|EDITOR|Retire|RETIRE)/i;
const vis = (root) => [...root.querySelectorAll('button')].filter((b) => !b.disabled && b.offsetParent && !SKIPPY.test(b.textContent.trim()));
const mroot = document.getElementById('modal-root');
if (mroot && mroot.children.length) {
  const bs = vis(mroot);
  const safe = bs.filter((b) => /^(Close|OK|Continue|Cancel|No|Yes|Got it|Done)/i.test(b.textContent.trim()));
  const b = safe.length ? pick(safe) : bs.length ? pick(bs) : null;
  if (b) { b.click(); return 'modal:' + b.textContent.trim().slice(0, 30); }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  return 'esc';
}
const stage = document.getElementById('stage');
if (window.WFS && !window.WFS.game) { window.__games = (window.__games || 0) + 1; window.WFS.startNew(window.__path, 3); return 'new game'; }
// König's chess read: a board takes moves, not buttons. Pick a piece, then one of its squares.
const press = (el) => { const r = el.getBoundingClientRect(); const o = { bubbles: true, clientX: r.x + 4, clientY: r.y + 4 }; el.dispatchEvent(new PointerEvent('pointerdown', o)); document.dispatchEvent(new PointerEvent('pointerup', o)); };
const board = stage.querySelector('.chess:not(.done) .chess-board');
if (board && !stage.querySelector('.chess-promo') && Math.random() < 0.9) {
  const to = [...board.querySelectorAll('.cb-sq.tgt, .cb-sq.cap')];
  if (to.length) { const t = pick(to); press(t); return 'chess:to ' + t.dataset.sq; }
  const mine = [...board.querySelectorAll('.cb-sq.mine')];
  if (mine.length) { const s = pick(mine); press(s); return 'chess:pick ' + s.dataset.sq; }
}
// The first heartbeat stops until its side is pressed.
const pop = document.querySelector('.heart-pop');
if (pop) { document.dispatchEvent(new KeyboardEvent('keydown', { key: /Press Q/.test(pop.textContent) ? 'q' : 'e' })); return 'heart:' + pop.textContent; }
const btns = vis(stage);
if (btns.length && Math.random() < 0.8) { const b = pick(btns); b.click(); return 'btn:' + b.textContent.trim().slice(0, 30); }
stage.click();
document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
return 'adv';
"""


def main():
    srv = serve()
    prof = tempfile.mkdtemp(prefix='wfs-ff-')
    with open(os.path.join(prof, 'user.js'), 'w') as f:
        f.write(f'user_pref("marionette.port", {MPORT});\nuser_pref("media.autoplay.default", 0);\n')
        # Downloads (EXPORT, BACKUP) go straight to <profile>/downloads; listed in the output.
        dl = os.path.join(prof, 'downloads')
        os.makedirs(dl)
        f.write(f'user_pref("browser.download.folderList", 2);\nuser_pref("browser.download.dir", "{dl}");\nuser_pref("browser.download.useDownloadDir", true);\nuser_pref("browser.download.always_ask_before_handling_new_types", false);\nuser_pref("browser.helperApps.neverAsk.saveToDisk", "application/zip,application/octet-stream");\nuser_pref("browser.download.manager.showWhenStarting", false);\nuser_pref("browser.download.alwaysOpenPanel", false);\n')
    ff = subprocess.Popen(['firefox', '--headless', '--marionette', '-no-remote', '--profile', prof], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out = {'errors': [], 'steps': 0}
    try:
        m = Marionette(MPORT)
        m.cmd('WebDriver:NewSession', {'capabilities': {}})
        m.cmd('WebDriver:SetTimeouts', {'script': int(float(args.get('stimeout', 30)) * 1000)})
        m.cmd('WebDriver:Navigate', {'url': f'http://127.0.0.1:{HTTP_PORT}/{PAGE}'})
        time.sleep(1.0)
        for _ in range(100):   # boot opens IndexedDB before the title shows (app.ready)
            if m.js('return !!((window.WFS && window.WFS.ready) || (window.WFSE && window.WFSE.ready) || !/index|editor/.test(location.pathname));'): break
            time.sleep(0.1)
        m.js(HOOK)
        if 'script' in args:
            src = open(args['script']).read()
            out['script'] = m.js(src, asy=True)
        elif PAGE == 'index.html':
            m.js("WFS.settings.textMode = 'instant'; localStorage.clear(); window.__path = arguments[0];", [args.get('path', 'eureka_luft')])
            if 'disc' in args:
                # Import a .wayfarer through the shelf (as the DISCS tab does) and play its career.
                out['disc'] = m.js("""
                  const done = arguments[arguments.length - 1];
                  (async () => {
                    const shelf = WFS.lib.shelf;
                    const bytes = new Uint8Array(await (await fetch('/' + arguments[0])).arrayBuffer());
                    const res = await shelf.importDiscFile(bytes, WFS.content);
                    window.__path = 'disc:' + res.record.id;
                    done(window.__path);
                  })().catch((e) => done('IMPORT FAILED: ' + e + ' ' + (e.stack || '')));
                """, [os.path.relpath(os.path.abspath(args['disc']), ROOT) if os.path.isabs(args['disc']) else args['disc']], asy=True)
                if str(out['disc']).startswith('IMPORT FAILED'): out['errors'].append(out['disc'])
            t0 = time.time()
            while time.time() - t0 < SECS and not out['errors']:
                r = m.js(CLICKER)
                out['steps'] += 1
                if 'verbose' in args and r != 'adv': print(r, flush=True)
                if out['steps'] % 200 == 0 and 'verbose' in args:
                    print(out['steps'], m.js("const g = window.WFS?.game; return location.href + ' ' + (g ? `${g.state.time.phase} ${g.state.time.year} t${g.state.time.turn} ${g.state.time.step}` : 'no game');"), flush=True)
                if r and r.startswith('CRASH'):
                    out['errors'].append(r); break
                time.sleep(0.03)
            out['where'] = m.js("const g = window.WFS?.game; return g ? `${g.state.time.phase} ${g.state.time.year} t${g.state.time.turn} ${g.state.time.step}` : 'title';")
        out['errors'] += m.js('return window.__errs || [];') or []
        out['games'] = m.js('return window.__games || 0;')
        time.sleep(0.5)
        out['downloads'] = {n: os.path.getsize(os.path.join(dl, n)) for n in os.listdir(dl)}
        out['endings'] = m.js("try { return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('wfs.codex') || '{}')).map(([k, v]) => [k, Object.keys(v)])); } catch (e) { return String(e); }")
        if 'shot' in args:
            m.js("const s = document.createElement('style'); s.textContent = '*{animation:none!important;transition:none!important}'; document.head.append(s);")
            png = m.cmd('WebDriver:TakeScreenshot', {'full': True}).get('value')
            open(args['shot'], 'wb').write(base64.b64decode(png))
    finally:
        ff.kill(); srv.shutdown(); shutil.rmtree(prof, ignore_errors=True)
    print(json.dumps(out, indent=1)[:6000])
    sys.exit(1 if out['errors'] else 0)


main()
