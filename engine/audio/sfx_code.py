# Quiet effects made by code (no files, nothing to license). Each returns a float32 mono array at 44100 Hz, peak about 0.5. NO whoosh: not on cuts, not anywhere.
import numpy as np
from scipy.signal import butter, lfilter
SR = 44100; rng = np.random.default_rng(7)
def _t(d): return np.arange(int(SR * d)) / SR
def _lp(x, hz): b, a = butter(2, hz / (SR / 2)); return lfilter(b, a, x)
def _hp(x, hz): b, a = butter(2, hz / (SR / 2), 'high'); return lfilter(b, a, x)
def ding(): t = _t(1.6); return 0.5 * np.exp(-t * 3.2) * (np.sin(2 * np.pi * 880 * t) + 0.35 * np.sin(2 * np.pi * 2217 * t) + 0.15 * np.sin(2 * np.pi * 3500 * t))
def bell(): t = _t(3.0); return 0.4 * np.exp(-t * 1.4) * sum(a * np.sin(2 * np.pi * f * t) for f, a in [(392, 1), (784 * 1.01, .6), (1180, .45), (1650, .3), (2310, .2)])
def thud(): t = _t(0.5); f = 110 * np.exp(-t * 7) + 38; return 0.6 * np.exp(-t * 11) * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.2 * np.exp(-t * 60) * _lp(rng.standard_normal(len(t)), 600)
def knock(): z = np.zeros(int(SR * 0.9)); a = thud()[:int(SR * 0.25)] * 0.9; z[:len(a)] += a; z[int(SR * 0.35):int(SR * 0.35) + len(a)] += a; return z
def pop(): t = _t(0.18); return 0.5 * np.exp(-t * 28) * np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 18) + 200) / SR)
def tick(): t = _t(0.06); return 0.4 * np.exp(-t * 120) * _hp(rng.standard_normal(len(t)), 2500)
def step(): t = _t(0.16); return 0.5 * np.exp(-t * 28) * _lp(rng.standard_normal(len(t)), 900)
def horn(): t = _t(1.2); env = np.minimum(1, t * 12) * np.exp(-np.maximum(0, t - 0.8) * 9); return 0.3 * env * (np.sin(2 * np.pi * 220 * t) + 0.6 * np.sin(2 * np.pi * 277 * t) + 0.3 * np.sin(2 * np.pi * 440 * t))
def steam(): t = _t(1.1); return 0.35 * np.minimum(1, t * 6) * np.exp(-np.maximum(0, t - 0.1) * 3) * _hp(rng.standard_normal(len(t)), 2200)   # a short hiss, it is not a whoosh
ALL = {k: v for k, v in globals().items() if callable(v) and not k.startswith('_') and k not in ('butter', 'lfilter')}
# Ambient bed from the world timeline: wind, rain, night insects. Stays very quiet. keys = [{t, hour, rain, wind}]
def bed(keys, total):
    n = int(SR * total); t = np.arange(n) / SR; kt = [k['t'] for k in keys]; g = lambda name, d=0: np.interp(t, kt, [k.get(name, d) for k in keys])
    wind, rain, hour = g('wind'), g('rain'), g('hour', 12); gust = 0.6 + 0.4 * np.sin(t * 0.7) * np.sin(t * 0.37 + 1)
    w = _lp(rng.standard_normal(n), 450) * (0.25 + 1.6 * wind) * gust; r = _hp(_lp(rng.standard_normal(n), 7000), 1200) * rain * 1.1
    night = np.clip((np.abs(((hour + 12) % 24) - 12) - 0) , 0, 12) ; isnight = ((hour > 19.5) | (hour < 5.5)).astype(float) * (1 - rain * 0.7)
    cr = 0.05 * isnight * np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0.2) * (np.sin(2 * np.pi * 1.7 * t) > -0.3)
    return (w * 0.5 + r * 0.5 + cr).astype(np.float32)
