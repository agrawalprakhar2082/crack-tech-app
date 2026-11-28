# Original phonk-style loop for loop Reels: hard 808, cowbell melody, half-time drums, impacts on section cuts.
# Everything is synthesized here (numpy only): no samples, no existing melodies or copyrighted sounds.
# Reads <dir>/sfx.json from render.js:
#   section -> impact hit (and a riser into the last section)
#   pop     -> quiet tick
#   seen    -> low alarm hit
#   bounce  -> tennis-ball thock (lvl 1 = landing, 0 = mid-air bounce, quieter)
# Usage: python3 phonk_music.py <dir> <bpm> <beats>  -> <dir>/music.wav (beats a multiple of 4; loops seamlessly)
import json, sys
import numpy as np, soundfile as sf

d = sys.argv[1]; BPM = float(sys.argv[2]); BEATS = int(sys.argv[3])
SR = 44100; BEAT = 60 / BPM; L = int(round(BEATS * BEAT * SR)); rng = np.random.default_rng(3)
def T(sec): return np.arange(int(sec * SR)) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))
stems = {k: np.zeros(L + SR * 3) for k in ("kick", "bass", "clap", "hat", "bell", "fx")}
def put(stem, w, beat):
    i = int(round(beat * BEAT * SR)); w = w[:len(stems[stem]) - i]; stems[stem][i:i + len(w)] += w

# --- sounds ---
t = T(0.45); kick = np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t * 35)) / SR) * np.exp(-t * 7); kick = np.tanh(kick * 2.2)
def bass808(m, dur):
    t = T(dur); f = note(m) * (1 + 0.25 * np.exp(-t * 18))          # small downward glide into the note
    w = np.sin(2 * np.pi * np.cumsum(f) / SR); w = np.tanh(w * 3.0 + 0.6 * np.sin(4 * np.pi * np.cumsum(f) / SR))
    env = np.minimum(1, t / 0.005) * np.exp(-t * 1.6); return w * env
clap = np.zeros(int(0.25 * SR))
for k, off in enumerate((0, 0.012, 0.024)):
    n = rng.uniform(-1, 1, int(0.2 * SR)) * np.exp(-T(0.2) * (60 if k < 2 else 22)); i = int(off * SR); clap[i:i + len(n)] += n
hat = rng.uniform(-1, 1, int(0.05 * SR)) * np.exp(-T(0.05) * 90)
def cowbell(m, dur=0.2):
    t = T(dur); f = note(m); w = np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    return w * np.exp(-t * 16) * 0.5
def impact():
    t = T(1.0); boom = np.sin(2 * np.pi * np.cumsum(30 + 90 * np.exp(-t * 6)) / SR) * np.exp(-t * 3)
    noise = rng.uniform(-1, 1, len(t)) * np.exp(-t * 5) * 0.5; return np.tanh(boom * 2) + noise
def riser(sec):
    t = T(sec); n = rng.uniform(-1, 1, len(t)) * (t / sec) ** 2; return n * 0.6

# --- arrangement: D minor, 2-bar loop Dm - Bb - Gm - A ---
ROOTS = [38, 34, 31, 33]                       # D2, Bb1, G1, A1 (one per bar)
MELODY = [(0, 74), (0.5, 77), (1, 74), (1.75, 81), (2, 79), (2.5, 77), (3, 74), (3.5, 72),   # 2-bar cowbell motif (own)
          (4, 74), (4.5, 77), (5, 81), (5.5, 79), (6, 77), (6.75, 76), (7, 74), (7.5, 69)]
for bar in range(BEATS // 4):
    b0 = bar * 4
    for kb in (0, 1.5, 2.75): put("kick", kick, b0 + kb)
    for cb in (1, 3): put("clap", clap, b0 + cb)
    for h in range(8): put("hat", hat * (0.6 if h % 2 else 1), b0 + h * 0.5)
    if bar % 2 == 1:
        for r in range(6): put("hat", hat * 0.7, b0 + 3 + r / 6)            # triplet roll at the end of every 2nd bar
    root = ROOTS[bar % 4]; put("bass", bass808(root, BEAT * 2.4), b0); put("bass", bass808(root, BEAT * 1.4), b0 + 2.5)
    for off, m in MELODY:
        if (bar % 2) * 4 <= off < (bar % 2) * 4 + 4: put("bell", cowbell(m), b0 + off - (bar % 2) * 4)
ev = json.load(open(f"{d}/sfx.json"))
secs = sorted(e["t"] for e in ev if e["kind"] == "section")
for e in ev:
    b = e["t"] / BEAT
    if e["kind"] == "section" and e["t"] > 0.01: put("fx", impact() * 0.8, b)
    elif e["kind"] == "pop": put("fx", np.sin(2 * np.pi * 1800 * T(0.03)) * np.exp(-T(0.03) * 120) * 0.12, b)
    elif e["kind"] == "bounce":                   # tennis-ball thock: short low-passed knock + a falling body tone
        t = T(0.09); body = np.sin(2 * np.pi * np.cumsum(420 - 120 * t / 0.09) / SR) * np.exp(-t * 45)
        knock = rng.uniform(-1, 1, len(t)) * np.exp(-t * 160); w = body + 0.5 * knock
        put("fx", w * (0.5 if e.get("lvl", 1) else 0.3), b)
    elif e["kind"] == "seen": put("fx", np.sin(2 * np.pi * np.cumsum(220 * np.exp(-T(0.25) * 4)) / SR) * np.exp(-T(0.25) * 9) * 0.35, b)
if len(secs) > 1:                              # riser into the last section (the finale)
    r = riser(BEAT * 4); put("fx", r, secs[-1] / BEAT - 4)
# --- mix ---
mixw = {"kick": .9, "bass": .55, "clap": .38, "hat": .16, "bell": .22, "fx": .5}
stems["hat"] = fft_filter(stems["hat"], lo=6000); stems["clap"] = fft_filter(stems["clap"], lo=900, hi=9000)
stems["bell"] = fft_filter(stems["bell"], lo=500, hi=5000); stems["bass"] = fft_filter(stems["bass"], hi=900)
out = sum(stems[k] * v for k, v in mixw.items())
loop = out[:L].copy(); loop[:len(out) - L] += out[L:]                 # wrap the tail so the loop is seamless
loop = np.tanh(loop * 1.2); loop = loop / np.abs(loop).max() * 0.9
sf.write(f"{d}/music.wav", np.stack([loop, loop], 1), SR); print("music", round(L / SR, 2), "s")
