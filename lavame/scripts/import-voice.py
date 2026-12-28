"""Convierte la toma de voz + sus palabras en public/voz.mp3 y src/voice.json.
uso: import-voice.py voz.mp3 palabras.json
Respeta la interpretación: solo alarga los SILENCIOS entre líneas (voice_lib.GAPS)."""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np
from voice_lib import GAPS, R, lines

SR = 48000
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).copy()
norm = lambda s: re.sub(r"[^a-z0-9ñ]", "", unicodedata.normalize("NFD", s.lower().replace("ñ", "~")).encode("ascii", "ignore").decode().replace("~", "ñ"))
heard = [w for w in json.loads(Path(sys.argv[2]).read_text()) if norm(w["text"]) and "[" not in w["text"]]

want = []
for id_, say in lines():
    for w in re.sub(r"\[[^\]]*\]", " ", say).split():
        want.append((id_, w))
assert len(want) == len(heard), (len(want), len(heard), [norm(w["text"]) for w in heard])
for (i, w), h in zip(want, heard):
    assert norm(w) == norm(h["text"]), (w, h)

LEAD = 0.05
rms = lambda a, b: float(np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2) + 1e-12))
out, words, pos = [], [], 0.0
groups = []
for (id_, w), h in zip(want, heard):
    if not groups or groups[-1][0] != id_:
        groups.append((id_, []))
    groups[-1][1].append((w, h["start"], h["end"]))
n = len(groups)
# fin real de cada línea: último instante con sonido antes de la siguiente
for i, (id_, ws) in enumerate(groups):
    w, s, e = ws[-1]
    lim = groups[i + 1][1][0][1] if i < n - 1 else len(x) / SR
    ts = [t for t in np.arange(s, lim - 0.02, 0.01) if rms(t, t + 0.02) > 0.014]
    if ts and id_ != "lavame":
        ws[-1] = (w, s, float(ts[-1]) + 0.02)
cuts = [max(0, groups[0][1][0][1] - LEAD)]
for a, b in zip(groups, groups[1:]):
    s, e = a[1][-1][2], b[1][0][1]
    if e - s < 0.05:
        cuts.append((s + e) / 2)
        continue
    # punto más silencioso entre las dos líneas
    ts = np.arange(s, e, 0.01)
    cuts.append(float(ts[np.argmin([rms(t - 0.02, t + 0.02) for t in ts])]))
cuts.append(min(len(x) / SR, groups[-1][1][-1][2] + 0.4))
def fade(seg, a=0.008, b=0.02):
    seg = seg.copy(); na, nb = int(a * SR), int(b * SR)
    seg[:na] *= np.linspace(0, 1, na); seg[-nb:] *= np.linspace(1, 0, nb)
    return seg
for i, (id_, ws) in enumerate(groups):
    a, b = cuts[i], cuts[i + 1]
    keep_end = b
    if i < n - 1:
        gap = groups[i + 1][1][0][1] - ws[-1][2]
        extra = 0 if id_ == "lavame" else max(0, GAPS.get(id_, 0.2) - gap)  # nunca se recorta la interpretación
    else:
        extra = GAPS.get(id_, 0.2)
    seg = fade(x[int(a * SR):int(keep_end * SR)])
    for w, s, e in ws:
        words.append({"w": w, "s": round(pos + s - a, 3), "e": round(pos + e - a, 3), "line": id_})
    out.append(seg)
    pos += len(seg) / SR
    if extra > 0:
        z = np.zeros(int(extra * SR), np.float32)
        out.append(z)
        pos += len(z) / SR
y = np.concatenate(out)
dur = len(y) / SR
# boca: amplitud por cuadro (30 fps), con compresión suave
fr = SR // 30
e = np.array([np.sqrt(np.mean(y[i:i + fr] ** 2)) for i in range(0, len(y) - fr, fr)])
e = np.clip(e / np.percentile(e[e > 0.004], 92), 0, 1.15) ** 0.7
e[e < 0.16] = 0
tmp = R / "out/voz.wav"
tmp.parent.mkdir(exist_ok=True)
import wave
with wave.open(str(tmp), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
# limpieza ligera: corta graves, algo de presencia, de-esser suave y compresión
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-af", "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3600:t=q:w=1.1:g=1.8,deesser=i=0.25,acompressor=threshold=-20dB:ratio=2.6:attack=8:release=120:makeup=2,loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", "-b:a", "256k", str(R / "public/voz.mp3")], check=True)
(R / "src/voice.json").write_text(json.dumps({"estimated": False, "duration": round(dur, 3), "words": words, "env": [round(float(v), 2) for v in e]}, ensure_ascii=False))
print("duración", round(dur, 2), "s")
last = None
for w in words:
    if w["line"] != last: print(f'\n{w["s"]:6.2f} {w["line"]:10s}', end=" "); last = w["line"]
    print(w["w"], end=" ")
print()
