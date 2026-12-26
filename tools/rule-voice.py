"""Records what the goddesses say when there's a rule (js/ui/khan/rule.js), one word at a time: three voices that are nearly together, an old speech chip under them, and all of it through a loudspeaker that's too small.
  python3 tools/rule-voice.py en_US-ljspeech-medium.onnx en_US-kristin-medium.onnx [out folder]"""
import importlib.util, json, os, subprocess, sys, tempfile, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
spec = importlib.util.spec_from_file_location('tv', os.path.join(HERE, 'tape-voice.py')); tv = importlib.util.module_from_spec(spec); spec.loader.exec_module(tv)
SR = tv.SR
WORDS = {'dont': 'Don’t', 'look': 'Look', 'back': 'Back', 'run': 'Run', 'stop': 'Stop', 'down': 'Down', 'keep': 'Keep', 'to': 'To', 'the': 'The', 'light': 'Light', 'you': 'You', 'were': 'Were', 'told': 'Told', 'good': 'Good'}

def speaker(a, rng):
    a = tv.eq(np.tanh(a * 3.6) / np.tanh(3.6), 150, 4200, 3); room = np.concatenate([a, np.zeros(int(SR * 0.9))])
    for d, g in ((409, 0.2), (977, 0.17), (2111, 0.14), (3907, 0.12), (6421, 0.09), (9973, 0.06)): room[d:d + len(a)] += a * g
    n = tv.eq(rng.normal(0, 1, len(room)), 300, 4200, 2) * 0.006; k = np.exp(-np.arange(len(room)) / SR / 0.5); f = int(0.12 * SR); room = (room + n * k); room[-f:] *= np.linspace(1, 0, f); return tv.norm(room, 0.9)

def word(text, models, i):
    rng = np.random.default_rng(100 + i); takes = []
    for m, rate, late in ((0, 0.9, 0), (1, 0.83, 0.015), (0, 0.7, 0.03)):
        tv.V = models[m]; a = tv.say(text + '.', 1.12, 0.35); a = tv.at_speed(a, np.full(int(len(a) / rate) + 8, rate)); takes.append(np.concatenate([np.zeros(int(late * SR)), tv.norm(a)]))
    low = takes[0]; return speaker(tv.mix((takes[0], 0.85), (takes[1], 0.5), (takes[2], 0.42), (tv.chip(low, 62), 0.26)), rng)

if __name__ == '__main__':
    import imageio_ffmpeg
    from piper_tts import PiperVoice
    models = [PiperVoice.load(p) for p in sys.argv[1:3]]; out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'assets/horror')
    parts = [np.zeros(int(0.3 * SR))]; clips = {}
    for i, (k, t) in enumerate(WORDS.items()):
        a = word(t, models, i); clips[k] = [round(sum(map(len, parts)) / SR, 3), round(len(a) / SR, 3)]; parts += [a, np.zeros(int(0.3 * SR))]
    a = np.clip(np.concatenate(parts), -1, 1); tmp = tempfile.mktemp('.wav')
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())
    f = os.path.join(out, 'rules.mp3'); subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '56k', f], check=True); os.remove(tmp)
    print(f'{len(a) / SR:.1f}s', os.path.getsize(f) // 1024, 'KB'); print(json.dumps(clips))
