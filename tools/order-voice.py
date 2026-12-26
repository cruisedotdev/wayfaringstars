"""Records the short orders that come over the loudspeakers (js/ui/khan/pa.js), in the voice that says the rules (rule-voice.py). The words are in SPOKEN in pa.js, in the same order.
  python3 tools/order-voice.py en_US-ljspeech-medium.onnx en_US-kristin-medium.onnx [out folder]"""
import importlib.util, os, re, subprocess, sys, tempfile, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
spec = importlib.util.spec_from_file_location('rv', os.path.join(HERE, 'rule-voice.py')); rv = importlib.util.module_from_spec(spec); spec.loader.exec_module(rv); SR = rv.SR

if __name__ == '__main__':
    import imageio_ffmpeg
    from piper_tts import PiperVoice
    src = open(os.path.join(ROOT, 'js/ui/khan/pa.js'), encoding='utf-8').read(); said = re.findall(r"(\w+): '([^']+)'", re.search(r'SPOKEN = \{(.*?)\};', src, re.S)[1]); order = re.findall(r"'(\w+)'", re.search(r'ORDERS = \[(.*?)\];', src, re.S)[1])
    assert [k for k, _ in said] == order, 'ORDERS and SPOKEN are not in the same order'
    models = [PiperVoice.load(p) for p in sys.argv[1:3]]; out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'assets/horror'); parts = [np.zeros(int(0.1 * SR))]; takes = []
    for i, (_, t) in enumerate(said):
        a = rv.word(t.rstrip('.'), models, 40 + i); takes.append([round(sum(map(len, parts)) / SR, 3), round(len(a) / SR, 3)]); parts += [a, np.zeros(int(0.12 * SR))]
    a = np.clip(np.concatenate(parts), -1, 1); tmp = tempfile.mktemp('.wav')
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())
    f = os.path.join(out, 'orders.mp3'); subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-b:a', '56k', f], check=True); os.remove(tmp)
    print(f'{len(a) / SR:.1f}s', os.path.getsize(f) // 1024, 'KB'); print(takes)
