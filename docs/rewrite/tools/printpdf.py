# Print an HTML file to PDF with headless Firefox over Marionette.
# usage: python3 printpdf.py input.html output.pdf
import json, socket, subprocess, sys, time, os, base64, tempfile, shutil
inp, outp = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
port = 2829
prof = tempfile.mkdtemp(prefix='ffprof')
open(os.path.join(prof, 'user.js'), 'w').write(f'user_pref("marionette.port", {port});\nuser_pref("print.always_print_silent", true);\n')
ff = subprocess.Popen(['firefox', '--headless', '--marionette', '-no-remote', '--profile', prof], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        try:
            s = socket.create_connection(('127.0.0.1', port)); break
        except OSError: time.sleep(0.2)
    f = s.makefile('rb')
    def read():
        n = b''
        while True:
            c = f.read(1)
            if c == b':': break
            n += c
        return json.loads(f.read(int(n)))
    read()
    mid = [0]
    def cmd(name, params):
        mid[0] += 1
        d = json.dumps([0, mid[0], name, params]).encode()
        s.sendall(str(len(d)).encode() + b':' + d)
        r = read()
        if r[2]: raise RuntimeError(r[2])
        return r[3]
    cmd('WebDriver:NewSession', {'capabilities': {}})
    cmd('WebDriver:Navigate', {'url': 'file://' + inp})
    time.sleep(1.5)
    r = cmd('WebDriver:Print', {'background': True, 'shrinkToFit': False, 'page': {'width': 21.0, 'height': 29.7}, 'margin': {'top': 1.6, 'bottom': 1.6, 'left': 1.6, 'right': 1.6}, 'orientation': 'portrait'})
    open(outp, 'wb').write(base64.b64decode(r['value']))
    print('wrote', outp)
finally:
    ff.kill(); shutil.rmtree(prof, ignore_errors=True)
