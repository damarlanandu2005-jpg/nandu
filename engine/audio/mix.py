# usage: python3 mix.py --voice voice.mp3 --out mix.m4a [--cues cues.json] [--weather weather.json] [--sfxdir DIR] [--total S]
#   cues.json  = [{"t": 2.4, "sound": "code:ding" | "file.mp3", "gain": -12, "dur": 2.0}]   file sounds are looked up in --sfxdir (keep it OUTSIDE git)
#   weather.json = the world timeline [{t, hour, rain, wind}]: makes a very quiet wind/rain/night bed that follows the picture
# Rules: the voice is the loudest thing. Under speech the bed and effects drop (ducking). Final loudness about -14 LUFS. No whoosh sounds. Prints the checks.
import argparse, json, subprocess, os, sys, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import sfx_code as C
SR = C.SR; ap = argparse.ArgumentParser(); [ap.add_argument('--' + k) for k in ('voice', 'out', 'cues', 'weather', 'sfxdir', 'total')]; a = ap.parse_args()
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(raw, np.float32).copy()
db = lambda x: 20 * np.log10(max(x, 1e-9)); rms = lambda x: float(np.sqrt(np.mean(x * x) + 1e-12))
voice = load(a.voice); total = float(a.total or len(voice) / SR + 0.8); n = int(total * SR); V = np.zeros(n, np.float32); V[:min(n, len(voice))] = voice[:n]
win = int(0.05 * SR); env = np.sqrt(np.convolve(V * V, np.ones(win) / win, 'same')); speaking = (env > 0.02 * max(1e-6, env.max())).astype(float)
duck = np.convolve(speaking, np.hanning(int(0.35 * SR)) / np.hanning(int(0.35 * SR)).sum(), 'same'); duck = np.clip(duck * 1.6, 0, 1)        # smooth: fast down, slower back up
vr = rms(V[speaking > 0.5]); S = np.zeros(n, np.float32); SL = np.zeros(n, np.float32); notes = []
for c in json.load(open(a.cues)) if a.cues else []:
    name = c['sound']
    if any(w in name.lower() for w in ('whoosh', 'swish', 'swoosh')): notes.append(f"skipped '{name}': no whoosh sounds"); continue
    x = C.ALL[name[5:]]() if name.startswith('code:') else load(os.path.join(a.sfxdir or '.', name)); x = x[:int(c['dur'] * SR)] if c.get('dur') else x; x = x * np.minimum(1, np.arange(len(x))[::-1] / (0.03 * SR + 1)) if c.get('dur') else x; x = x / max(1e-6, np.abs(x).max()) * 0.9
    x = x * 10 ** (c.get('gain', -14) / 20) * vr / 0.9; i = int(c['t'] * SR); (SL if c.get('loud') else S)[i:i + len(x)] += x[:max(0, n - i)]
B = C.bed(json.load(open(a.weather)), total) if a.weather else np.zeros(n, np.float32); B = B[:n]; B = B / max(1e-6, rms(B)) * vr * 10 ** (-27 / 20) if a.weather else B
M = V + (B + S) * (1 - 0.7 * duck) + SL * (1 - 0.3 * duck); out = '/tmp/_mix.wav'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', a.out], input=M.astype(np.float32).tobytes())
others = (B + S) * (1 - 0.7 * duck); sp = speaking > 0.5
print(json.dumps({'seconds': round(total, 2), 'voice_over_rest_db_while_speaking': round(db(rms(V[sp])) - db(rms(others[sp])), 1) if sp.any() else None, 'rest_level_db_vs_voice_when_silent': round(db(rms(others[~sp])) - db(vr), 1) if (~sp).any() else None, 'notes': notes}))
