# Original lo-fi bed for loop Reels with a voice-over: soft electric-piano chords, round bass, gentle kick/snare,
# swung hats, vinyl crackle, and very soft tones on the page's events (enq = found, seen = miss). Mostly below and
# around the voice's range, with no lead melody, so speech stays clear. Everything is synthesized (numpy only).
# Usage: python3 lofi_music.py <dir> <seconds> [bpm]  -> <dir>/music.wav (loops: the tail wraps into the start)
import json, sys
import numpy as np, soundfile as sf
d, secs = sys.argv[1], float(sys.argv[2]); BPM = float(sys.argv[3]) if len(sys.argv) > 3 else 84
SR = 44100; BEAT = 60 / BPM; L = int(round(secs * SR)); rng = np.random.default_rng(11)
out = np.zeros(L + SR * 4)
def T(s): return np.arange(int(s * SR)) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
def put(w, t0, g=1.0):
    i = int(round(t0 * SR))
    if i >= len(out): return
    w = w[:len(out) - i]; out[i:i + len(w)] += w * g
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def epiano(m, dur):                     # FM-ish electric piano with slow tremolo
    t = T(dur); f = note(m); mod = np.sin(2 * np.pi * f * 2 * t) * 1.2 * np.exp(-t * 3)
    w = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 1.4) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t))
    a = int(.01 * SR); w[:a] *= np.linspace(0, 1, a); return w
def bass(m, dur):
    t = T(dur); w = np.sin(2 * np.pi * note(m) * t) + 0.25 * np.sin(4 * np.pi * note(m) * t)
    env = np.minimum(1, t / 0.02) * np.exp(-t * 1.8); return w * env
kick = np.sin(2 * np.pi * np.cumsum(50 + 70 * np.exp(-T(.35) * 30)) / SR) * np.exp(-T(.35) * 9)
snare = lowpass(rng.uniform(-1, 1, int(.25 * SR)), 3500) * np.exp(-T(.25) * 18) + np.sin(2 * np.pi * 190 * T(.25)) * np.exp(-T(.25) * 25) * .4
hat = rng.uniform(-1, 1, int(.04 * SR)) * np.exp(-T(.04) * 120)
# Fmaj7 - Em7 - Dm7 - Cmaj7 (a common, unowned progression), one chord per bar
CH = [(41, [53, 57, 60, 64]), (40, [52, 55, 59, 62]), (38, [50, 53, 57, 60]), (36, [48, 52, 55, 59])]
bars = int(np.ceil(secs / (4 * BEAT))) + 1
for bar in range(bars):
    t0 = bar * 4 * BEAT; root, tones = CH[bar % 4]
    for k, m in enumerate(tones): put(epiano(m, 4 * BEAT), t0 + k * 0.025, .16)          # slightly strummed
    put(epiano(tones[1] + 12, 1.2), t0 + 2.5 * BEAT, .06)
    put(bass(root, 2 * BEAT), t0, .35); put(bass(root + 7, 1.5 * BEAT), t0 + 2.5 * BEAT, .25)
    for b, g in ((0, .55), (2.5, .4)): put(kick, t0 + b * BEAT, g)
    for b in (1, 3): put(snare, t0 + b * BEAT, .22)
    for h in range(8): put(hat, t0 + (h * .5 + (.08 if h % 2 else 0)) * BEAT, .05 if h % 2 else .08)   # swung
try:
    for e in json.load(open(f"{d}/sfx.json")):
        if e["kind"] == "enq": put(np.sin(2 * np.pi * 1046 * T(.25)) * np.exp(-T(.25) * 14), e["t"], .06)
        elif e["kind"] == "back": put(np.sin(2 * np.pi * 523 * T(.25)) * np.exp(-T(.25) * 14), e["t"], .05)
        elif e["kind"] == "seen": put(np.sin(2 * np.pi * 330 * T(.25)) * np.exp(-T(.25) * 12), e["t"], .07)
except FileNotFoundError: pass
crackle = np.zeros(len(out)); idx = rng.integers(0, len(out), int(len(out) / SR * 30)); crackle[idx] = rng.uniform(-1, 1, len(idx))
out += lowpass(crackle, 6000) * .05 + lowpass(rng.uniform(-1, 1, len(out)), 900) * .006
out = lowpass(out, 7000)
loop = out[:L].copy(); loop[:len(out) - L] += out[L:]
loop = np.tanh(loop * 1.3); loop = loop / np.abs(loop).max() * 0.85
sf.write(f"{d}/music.wav", np.stack([loop, loop], 1), SR); print("lofi", round(L / SR, 2), "s")
