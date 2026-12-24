#!/usr/bin/env python3
"""Records the horror's tape voice (Agnes Khan): reads the lines in horror/tapes.js, says each one with Piper's
"ljspeech" voice (trained on public domain recordings), damages it, and writes assets/horror/*.mp3 and
horror/voice_index.js. The game only plays the results, so nobody needs any of this to play or edit it.

  pip install numpy piper-tts imageio-ffmpeg
  python3 tools/tape-voice.py en_US-ljspeech-medium.onnx [--jobs=6]

The model (and its .onnx.json) is at huggingface.co/rhasspy/piper-voices, en/en_US/ljspeech/medium.
Ways to record a line: tape · near · room · clean · word · them · wrong (see tapes.js)."""
import json, os, subprocess, sys, tempfile, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KH = os.path.join(ROOT, 'js/content/paths/agnes_khan/horror')
OUT = os.path.join(ROOT, 'assets/horror')
SR = 22050
GAP = 0.3  # silence between lines in a file, so a line never brings the next one with it
V = None

def eq(a, lo, hi, slope=4):
    f = np.fft.rfftfreq(len(a), 1 / SR)
    g = 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** (2 * slope)) / np.sqrt(1 + (f / hi) ** (2 * slope))
    return np.fft.irfft(np.fft.rfft(a) * g, len(a))
def norm(a, to=0.8): return a / max(1e-9, np.abs(a).max()) * to
def trim(a, pad=0.04):
    k = np.where(np.abs(a) > 0.012)[0]; p = int(pad * SR)
    return a[max(0, k[0] - p):k[-1] + 2 * p] if len(k) else a
def at_speed(a, sp):
    pos = np.cumsum(sp); return np.interp(pos[pos < len(a) - 1], np.arange(len(a)), a)

def say(text, slow, noise=0.45):
    from piper_tts import SynthesisConfig
    f = tempfile.mktemp('.wav')
    with wave.open(f, 'wb') as w: V.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=slow, noise_scale=noise, noise_w_scale=0.55))
    with wave.open(f) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    os.remove(f)
    return trim(a)

def tape(a, rng, pitch=0.94, wow=0.006, hiss=0.009, lo=220, hi=3300, drive=2.2, drop=0.35, drag=0.0, edge=0.12):
    """A worn cassette: the speed wanders, the top's gone, it's a bit too loud for the tape, and it drops out."""
    a = np.concatenate([np.zeros(int(edge * SR)), a, np.zeros(int(edge * SR))]); n = int(len(a) / pitch * 1.6) + SR; t = np.arange(n) / SR
    k = np.arange(0, t[-1] + 2, 0.7); drift = np.interp(t, k, rng.normal(0, wow * 0.7, len(k)))
    sp = pitch * (1 + wow * np.sin(2 * np.pi * 0.55 * t) + 0.0016 * np.sin(2 * np.pi * 9.3 * t) + drift)
    if drag: L = len(a) / SR / pitch; sp *= 1 - drag * np.clip((t - L * 0.45) / (L * 0.55), 0, 1) ** 1.5
    a = at_speed(a, sp); t = t[:len(a)]
    a = eq(np.tanh(a * drive) / np.tanh(drive), lo, hi)
    m = np.ones(len(a))
    for _ in range(rng.poisson(len(a) / SR * drop)):
        i = rng.integers(0, len(a)); m[i:i + int(SR * rng.uniform(0.03, 0.12))] *= rng.uniform(0.15, 0.6)
    m = np.convolve(m, np.ones(200) / 200, 'same')
    a = a * m * 0.75 + eq(rng.normal(0, 1, len(a)), 500, 5200, 2) * hiss
    f = int(0.02 * SR); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    return norm(a)

def chip(a, pitch=96, order=12):
    """Her mouth with a buzzer for a voice (linear prediction, as in a 1980 talking toy)."""
    b = eq(a, 80, 3900)[::2]; b = np.append(b[0], b[1:] - 0.9 * b[:-1]); sr = SR // 2
    N = int(0.02 * sr); W = int(N * 1.6); win = np.hanning(W); st = np.zeros(order); P = sr / pitch; nxt = 0.0; out = []
    rng = np.random.default_rng(1)
    for s in range(0, len(b) - W, N):
        x = b[s:s + W] * win
        if np.dot(x, x) < 2e-4: out.append(np.zeros(N)); st[:] = 0; nxt = (nxt - N) % P; continue
        full = np.correlate(x, x, 'full')[W - 1:]; r = full[:order + 1].copy(); r[0] *= 1.0005
        A = np.zeros(order + 1); A[0] = 1; E = r[0]
        for i in range(1, order + 1):
            k = -(r[i] + np.dot(A[1:i], r[i - 1:0:-1])) / E; B = A.copy(); A[1:i] = B[1:i] + k * B[i - 1:0:-1]; A[i] = k; E *= 1 - k * k
        ex = np.zeros(N)
        if full[sr // 330:min(sr // 75, W - 1)].max() / full[0] > 0.32:
            while nxt < N: ex[int(nxt)] = np.sqrt(P); nxt += P
            nxt -= N
        else: ex = rng.normal(0, 1, N); nxt = 0.0
        ex *= np.sqrt(max(E, 1e-9) / W); y = np.zeros(N)
        for n in range(N): y[n] = ex[n] - np.dot(A[1:], st); st = np.roll(st, 1); st[0] = y[n]
        out.append(y)
    y = np.concatenate(out); p = 0.0
    for i in range(len(y)): p = y[i] + 0.9 * p; y[i] = p
    return norm(np.repeat(y, 2))

def mix(*parts):
    n = max(len(a) for a, _ in parts); o = np.zeros(n)
    for a, g in parts: o[:len(a)] += a * g
    return o

def wrong(a, rng):
    """Something that isn't her, working her voice: it drags, sticks, runs backwards and drops octaves."""
    low = at_speed(a, np.full(int(len(a) / 0.74) + 9, 0.74)); buzz = chip(a, 71); buzz = at_speed(buzz, np.full(int(len(buzz) / 0.74) + 9, 0.74))
    b = mix((low, 0.75), (buzz, 0.5), (np.concatenate([np.zeros(int(0.045 * SR)), low]), 0.35)); out = []; i = 0
    while i < len(b):
        L = int(SR * rng.uniform(0.16, 0.42)); seg = b[i:i + L]; k = rng.random(); i += L
        if k < 0.2 and len(seg) > 2000: s = seg[:int(SR * rng.uniform(0.04, 0.09))]; out += [s] * int(rng.integers(3, 6)) + [seg]   # sticks, then says it
        elif k < 0.3: out += [seg[::-1] * 0.7, seg]                                                                                  # backwards, then forwards
        elif k < 0.42: st = int(rng.integers(5, 11)); out.append(np.repeat(seg[::st], st)[:len(seg)])                                 # the rate falls
        else: out.append(seg)
    b = np.concatenate(out); t = np.arange(len(b)) / SR
    b = b * (0.82 + 0.18 * np.sign(np.sin(2 * np.pi * 33 * t)))
    return tape(norm(b), rng, pitch=1, wow=0.02, hiss=0.02, lo=120, hi=3800, drive=4.5, drop=1.1, drag=0.22)

def record(job):
    global V
    lid, text, fx, model = job
    if V is None:
        from piper_tts import PiperVoice
        V = PiperVoice.load(model)
    rng = np.random.default_rng(abs(hash_(lid)))
    if fx == 'word': a = tape(say(text + '.', 1.08, 0.3), rng, wow=0.003, drop=0.1, edge=0.02)
    elif fx == 'near': a = tape(say(text, 1.3, 0.3), rng, pitch=0.9, wow=0.0015, hiss=0.0008, lo=70, hi=7600, drive=1.3, drop=0)
    elif fx == 'room': a = say(text, 1.12, 0.7); e = np.zeros(len(a) + SR // 3); [e.__setitem__(slice(d, d + len(a)), e[d:d + len(a)] + a * g) for d, g in ((0, 1), (331, 0.4), (787, 0.3), (1511, 0.22), (2903, 0.13), (4801, 0.07))]; a = norm(eq(e, 160, 5200, 2))
    elif fx == 'clean': a = tape(say(text, 0.92, 0.8), rng, pitch=1.0, wow=0.002, hiss=0.004, lo=140, hi=6200, drive=1.5, drop=0)
    elif fx == 'them': s = say(text, 1.22, 0.35); a = tape(mix((s, 0.8), (chip(s, 88), 0.34), (np.concatenate([np.zeros(500), at_speed(s, np.full(len(s) * 2, 0.985))]), 0.4)), rng, pitch=0.87, wow=0.008, drop=0.5)
    elif fx == 'wrong': a = wrong(say(text, 1.1, 0.5), rng)
    else: a = tape(say(text, 1.15), rng)
    return lid, a.astype(np.float32)

def hash_(s):
    v = 2166136261
    for c in s: v = ((v ^ ord(c)) * 16777619) & 0x7fffffff
    return v

if __name__ == '__main__':
    import imageio_ffmpeg
    model = next(a for a in sys.argv[1:] if not a.startswith('--')); jobs = int(next((a[7:] for a in sys.argv if a.startswith('--jobs=')), 6))
    lines = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ LINES }} from '{KH}/tapes.js'; process.stdout.write(JSON.stringify(LINES))"]))
    os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor(jobs) as ex: done = dict(ex.map(record, [(k, l['say'], l['fx'], model) for k, l in lines.items()], chunksize=4))
    files = {}; clips = {}
    for k in lines:
        f = 'words' if k.startswith('w.') else f'tape{k[0]}' if k[0].isdigit() else 'any'
        at = files.setdefault(f, [np.zeros(int(GAP * SR))]); start = sum(map(len, at)) / SR
        at += [done[k], np.zeros(int(GAP * SR))]; clips[k] = [f, round(start, 3), round(len(done[k]) / SR, 3)]
    for f, parts in files.items():
        tmp = tempfile.mktemp('.wav'); a = np.clip(np.concatenate(parts), -1, 1)
        with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '48k', os.path.join(OUT, f'{f}.mp3')], check=True); os.remove(tmp)
        print(f, f'{len(a) / SR:.0f}s', f"{os.path.getsize(os.path.join(OUT, f + '.mp3')) // 1024} KB")
    with open(os.path.join(KH, 'voice_index.js'), 'w') as w:
        w.write('// Written by tools/tape-voice.py. Line id → [file in assets/horror, start (s), length (s)].\nexport const CLIPS = {\n' + ''.join(f"  '{k}': {json.dumps(v)},\n".replace('"', "'") for k, v in clips.items()) + '};\n')
    print(len(clips), 'lines')
