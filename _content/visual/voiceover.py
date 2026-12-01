# Voice-over for loop Reels: speaks each line with Kokoro at a given start time and writes <dir>/vo.wav (44.1 kHz,
# same length as the video), then reports each line's start, end and length so overlaps can be fixed.
# Usage: python3 voiceover.py <dir> <lines.json> <seconds> [speed]
#   lines.json: [[start_seconds, "spoken text"], ...]   (spell things out: "crack tech dot app")
# Mix: ffmpeg ducks the music under the voice (see README "Voice-over on loop Reels").
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
d, lines, total = sys.argv[1], json.load(open(sys.argv[2])), float(sys.argv[3]); speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.15
here = os.path.dirname(os.path.abspath(__file__)); m = os.path.join(here, "..", "video", "model")
k = Kokoro(f"{m}/kokoro-v1.0.onnx", f"{m}/voices-v1.0.bin"); SR = 24000
out = np.zeros(int(total * SR) + SR, dtype=np.float32); prev_end = 0
for t0, text in lines:
    a, sr = k.create(text, voice="am_michael", speed=speed, lang="en-us"); a = np.asarray(a, dtype=np.float32)
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 500):nz[-1] + 1500] if len(nz) else a
    i = int(t0 * SR); out[i:i + len(a)] += a[:len(out) - i]; end = t0 + len(a) / SR
    print(f"{t0:5.2f} → {end:5.2f} ({len(a)/SR:4.2f}s){'  ⚠ overlaps previous' if t0 < prev_end - 0.02 else ''}  {text}"); prev_end = end
out = out[:int(total * SR)]; out = out / max(1e-6, np.abs(out).max()) * 0.9
import subprocess, tempfile
tmp = os.path.join(d, "vo24.wav"); sf.write(tmp, out, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-ar", "44100", "-ac", "2", os.path.join(d, "vo.wav")], check=True); os.remove(tmp)
