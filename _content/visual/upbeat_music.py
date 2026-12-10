# Upbeat original background track for narrated Reels: four-on-the-floor kick, off-beat hats, plucky minor chord stabs,
# a soft bass, a riser before the payoff and a drop (fuller beat) from the payoff on. All synthesized here, so no copyright.
# Tap clicks from <dir>/sfx.json (kind 'enq') are added as soft ticks.
# Usage: python3 upbeat_music.py <dir> <seconds> <drop_at_seconds> [bpm=118]  -> <dir>/music.wav
import sys, json, numpy as np, soundfile as sf
d, secs, drop = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); BPM = float(sys.argv[4]) if len(sys.argv) > 4 else 118
SR = 48000; N = int(secs * SR); out = np.zeros(N); B = 60 / BPM; rng = np.random.default_rng(7)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += g * sig[: j - i]
def env(n, a=.005, r=.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def kick():
    n = int(.35 * SR); t = np.arange(n) / SR; f = 50 + 110 * np.exp(-t / .04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .12)
def hat(r=.03):
    n = int(.12 * SR); w = rng.standard_normal(n); w = np.diff(w, prepend=0); return w * env(n, .001, r) * .5
def clap():
    n = int(.25 * SR); w = rng.standard_normal(n); return w * env(n, .002, .07) * .5
def pluck(freqs, r=.22, g=.18):
    n = int(.6 * SR); t = np.arange(n) / SR
    s = sum(np.sign(np.sin(2 * np.pi * f * t)) * .3 + np.sin(2 * np.pi * f * t) for f in freqs)
    k = np.ones(40) / 40; s = np.convolve(s, k, 'same')            # soften the square edge
    return s * env(n, .004, r) * g / len(freqs)
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, .01, dur * .8) * .45
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# A minor progression: Am - F - C - G (one bar each)
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; BASS = [45, 41, 36, 43]
beat = 0
while beat * B < secs:
    t = beat * B; bar = beat // 4; ch = CH[bar % 4]; dropped = t >= drop; pre = drop - 4 * B <= t < drop
    if not pre or beat % 2 == 0: add(kick(), t, .9 if dropped else .7)
    add(hat(), t + B / 2, .35 if dropped else .25)
    if dropped: add(hat(.015), t + B / 4, .15); add(hat(.015), t + 3 * B / 4, .15)
    if beat % 4 in (1, 3) and (dropped or bar % 2 == 1): add(clap(), t, .35)
    for k in (0, 1.5, 2.5) if beat % 4 == 0 else ((1.5,) if beat % 4 == 2 else ()):
        add(pluck([hz(m + 12) for m in ch], g=.22 if dropped else .16), t + k * B)
    if beat % 4 == 0: add(bass(hz(BASS[bar % 4]), 4 * B), t, .9 if dropped else .6)
    beat += 1
# riser into the drop (noise sweep + rising tone, 2 bars)
rl = 8 * B; n = int(rl * SR); tt = np.arange(n) / SR
rise = (rng.standard_normal(n) * .15 + np.sin(2 * np.pi * np.cumsum(300 + 900 * tt / rl) / SR) * .1) * (tt / rl) ** 2
add(rise, drop - rl, .8); add(clap() * 1.5, drop)
for e in (json.load(open(f"{d}/sfx.json")) if __import__('os').path.exists(f"{d}/sfx.json") else []):
    if e.get('kind') == 'enq': add(np.sin(2 * np.pi * 1600 * np.arange(int(.05 * SR)) / SR) * env(int(.05 * SR), .001, .015) * .25, e['t'])
fade = int(.4 * SR); out[-fade:] *= np.linspace(1, 0, fade)
out = np.tanh(out * 1.2) / np.tanh(1.2); out *= .7 / max(1e-9, np.abs(out).max())
sf.write(f"{d}/music.wav", np.stack([out, out], 1), SR); print("upbeat", round(secs, 2), "s, drop at", drop)
