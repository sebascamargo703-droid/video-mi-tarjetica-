"""Audio de "La silla vacía": síntesis propia con numpy, sin samples ni derechos de autor.

Genera en /public (todo en estéreo, con la misma reverberación de cuarto):
  music.mp3         22 s. Noche en La menor, casi quieta; se abre a La mayor cuando la silla se llena
  ambiente.mp3      22 s. Lluvia, zumbido del neón, tecleo, parpadeo, pasos, onda de cercanía, sillón
  notification.mp3  vibración doble + aviso
  door.mp3          pestillo, puerta y campanita
  stamp.mp3         golpe del sello + destello

Los tiempos salen de src/constants.ts: si cambias el ritmo, vuelve a correr  python3 scripts/make-audio.py
Requiere numpy y ffmpeg. Puedes reemplazar cualquier archivo por uno tuyo con el mismo nombre.
"""
import re
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
src = (ROOT / "src" / "constants.ts").read_text()
DUR = float(re.search(r"durationSec:\s*([\d.]+)", src).group(1))
SC = {m[1]: (float(m[2]), float(m[3])) for m in re.finditer(r"(\w+):\s*\{\s*from:\s*([\d.]+),\s*to:\s*([\d.]+)\s*\}", src)}
MO = {k: float(v) for k, v in re.findall(r"^\s*(\w+):\s*(-?[\d.]+),", src.split("export const MOMENTS")[1].split("} as const")[0], re.M)}
TX = dict(re.findall(r'(hook[12]):\s*"([^"]*)"', src))
rng = np.random.default_rng(11)
tm = lambda n: np.arange(n) / SR
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def filt(x, lo=None, hi=None):
    """Pasabanda suave en frecuencia."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    if lo:
        g *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X * g, len(x))


def room(x, secs=1.6, wet=0.25, dark=4200):
    """Reverberación por convolución con ruido que decae (distinto en cada oído)."""
    x = np.asarray(x, float)
    n = int(secs * SR)
    out = []
    for ch in range(2):
        r = np.random.default_rng(90 + ch)
        ir = filt(r.standard_normal(n) * np.exp(-tm(n) * 5.2 / secs), 180, dark)
        ir /= np.sqrt((ir**2).sum())
        s = x if x.ndim == 1 else x[:, ch]
        L = len(s) + n
        y = np.fft.irfft(np.fft.rfft(s, L) * np.fft.rfft(ir, L), L)[: len(s)]
        out.append(s * (1 - wet * 0.4) + y * wet)
    return np.stack(out, 1)


class Track:
    def __init__(self, secs):
        self.b = np.zeros((int(secs * SR), 2))

    def add(self, s, at, g=1.0, pan=0.0):
        i = int(at * SR)
        s = np.asarray(s, float)
        if i < 0:
            s, i = s[-i:], 0
        s = s[: max(0, len(self.b) - i)]
        if not len(s):
            return
        if s.ndim == 1:
            a = (pan + 1) * np.pi / 4
            s = np.stack([s * np.cos(a), s * np.sin(a)], 1) * 1.35
        self.b[i : i + len(s)] += s * g


def save(name, s, peak):
    s = s / max(1e-9, np.abs(s).max()) * peak
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"
        with wave.open(str(w), "wb") as f:
            f.setnchannels(2), f.setsampwidth(2), f.setframerate(SR)
            f.writeframes((np.clip(s, -1, 1) * 32767).astype(np.int16).tobytes())
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-b:a", "192k", str(ROOT / "public" / name)], check=True)
    print("✓", name, f"{len(s) / SR:.1f} s")


# ── instrumentos ──
def pad(notes, dur, att=1.5, rel=1.5, bright=900):
    n = int(dur * SR)
    t = tm(n)
    out = np.zeros((n, 2))
    for m in notes:
        for d in (-0.0035, 0.0028, 0.0008):
            ph = rng.random() * 6.28
            w = sum(np.sin(2 * np.pi * hz(m) * (1 + d) * k * t + ph * k) / k**1.4 for k in (1, 2, 3, 4, 5))
            p = rng.uniform(0.3, 0.7)
            out += np.stack([w * p, w * (1 - p)], 1)
    out = np.stack([filt(out[:, c], 60, bright) for c in (0, 1)], 1)
    return out * (np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel))[:, None] / (len(notes) * 2)


def felt(m, dur=3.0, vel=1.0):
    """Piano de fieltro: ataque blando y armónicos que se apagan primero."""
    n = int(dur * SR)
    t = tm(n)
    f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.1 + 0.9 * k)) for k, a in ((1, 1), (2, 0.42 * vel), (3, 0.2 * vel), (4, 0.1 * vel), (6, 0.04 * vel)))
    thud = filt(rng.standard_normal(n) * np.exp(-t * 90), 100, 900) * 0.5
    return (s + thud) * np.minimum(1, t / 0.008)


def sub(dur, f0, f1, dec):
    t = tm(int(dur * SR))
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 22)) / SR) * np.exp(-t * dec)


def noise(dur, lo, hi, shape):
    n = int(dur * SR)
    return filt(rng.standard_normal(n), lo, hi) * shape(np.linspace(0, 1, n))


CA, AV, VU, SI, CI = SC["calle"][0], SC["aviso"][0], SC["vuelta"][0], SC["silla"][0], SC["cierre"][0]

# ════════ MÚSICA ════════
mu = Track(DUR)
mu.add(pad([33, 45], SI + 0.4, 0.3, 0.6, 420), 0, 0.9)  # bajo de la noche
mu.add(pad([57, 60, 64], CA + 2.2, 0.8, 1.8, 700), 0, 0.33)
mu.add(pad([53, 57, 60, 64], AV - CA + 1.2, 1.6, 1.4, 800), CA + 0.6, 0.36)  # Fa: se abre la calle
mu.add(pad([50, 57, 62, 65], VU - AV + 0.6, 1.0, 0.8, 900), AV + 0.5, 0.36)  # Re menor: el aviso
mu.add(pad([52, 56, 59, 64, 68], SI - VU + 0.1, 1.2, 0.25, 1500), VU + 0.2, 0.5)  # Mi mayor: tensión que pide resolver
for at, m, v in [(0.02, 69, 1), (0.95, 72, 0.7), (1.5, 76, 0.9), (2.6, 71, 0.7), (4.2, 77, 0.8), (5.3, 72, 0.7), (6.4, 76, 0.8), (7.4, 69, 0.7), (9.75, 74, 1), (10.35, 77, 0.9), (11.0, 81, 0.9)]:
    mu.add(felt(m, 3.2, v), at, 0.3 * v, 0.25 if m % 2 else -0.25)
# pulso: entra con los pasos de Andrés y crece cuando se devuelve
bt = 60 / 92
t = MO["turn"]
k = 0
while t < SI - 0.05:
    p = (t - MO["turn"]) / (SI - MO["turn"])
    mu.add(sub(0.45, 95, 46, 8), t, 0.35 + 0.45 * p)
    mu.add(felt([64, 68, 71, 76, 80, 76, 71, 68][k % 8] + 12 * (p > 0.6), 0.9, 1), t, 0.12 + 0.14 * p, -0.35)
    mu.add(felt([71, 76, 80, 83][k % 4], 0.9, 1), t + bt / 2, 0.1 + 0.12 * p, 0.35)
    t += bt
    k += 1
mu.add(noise(1.7, 400, 7000, lambda x: x**3), SI - 1.7, 0.6)  # respiración antes del golpe
# la silla se llena: La mayor completo
mu.add(sub(1.6, 110, 41, 2.6), SI + 0.05, 1.1)
mu.add(pad([45, 52, 57, 61, 64, 69], DUR - SI, 0.12, 1.6, 2300), SI + 0.03, 1.15)
mu.add(pad([73, 76, 81, 85], DUR - SI - 0.4, 0.9, 1.6, 3200), SI + 0.4, 0.34)
for i, m in enumerate([57, 64, 69, 73, 76, 81]):
    mu.add(felt(m, 3.5, 1.1), SI + 0.05 + i * 0.075, 0.34, -0.5 + i * 0.2)
mu.add(felt(85, 3, 1), MO["stamp"] + 0.06, 0.3, 0.2)
for i, (dt, m) in enumerate([(0.05, 78), (0.42, 81), (0.78, 85), (1.2, 88)]):
    mu.add(felt(m, 2.6, 0.9), CI + dt, 0.24, 0.3 * (-1) ** i)
b = room(mu.b, 2.4, 0.42, 3800)
tt = tm(len(b))
save("music.mp3", b * (np.minimum(1, tt / 0.03) * np.minimum(1, (DUR - tt) / 1.1))[:, None], 0.86)

# ════════ AMBIENTE SINCRONIZADO ════════
am = Track(DUR)
n = len(am.b)
tt = tm(n)
inside = np.interp(tt, [0, CA + 0.2, CA + 1.3, MO["doorOpen"] + 0.8, SI - 0.1, SI, DUR], [0.28, 0.28, 1, 1, 0.75, 0.16, 0.1])
for ch in (0, 1):  # lluvia: afuera plena, adentro lejana
    r = np.random.default_rng(5 + ch)
    w = r.standard_normal(n)
    drops = np.zeros(n)
    idx = r.integers(0, n - 400, int(DUR * 55))
    drops[idx] = r.uniform(0.3, 1, len(idx))
    am.b[:, ch] += (filt(w, 900, 9000) * 0.05 + filt(np.convolve(drops, np.exp(-tm(400) * 900), "same"), 1500, 8000) * 0.5 + filt(w, 120, 500) * 0.05) * inside
hum = (np.sin(2 * np.pi * 120 * tt) + 0.5 * np.sin(2 * np.pi * 240 * tt) + 0.3 * np.sign(np.sin(2 * np.pi * 120 * tt))) * (0.85 + 0.15 * np.sin(tt * 13))
am.b += (filt(hum, 90, 1400) * np.interp(tt, [0, CA, CA + 1.5, AV - 0.2, AV + 1.5, DUR], [0.1, 0.12, 0.5, 0.35, 0, 0]))[:, None] * 0.05


def key_click():
    m = int(0.035 * SR)
    return filt(rng.standard_normal(m) * np.exp(-tm(m) * 190), 900, 5200)


for start, cps, text in ((MO["hookLine1"], 21, TX["hook1"]), (MO["hookLine2"], 26, TX["hook2"])):
    for i, c in enumerate(text.replace("\\n", " ")):
        at = start + (i + 1) / cps
        if c != " " and at > 0:
            am.add(key_click(), at, 0.5 * rng.uniform(0.6, 1), rng.uniform(-0.3, 0.1))
# parpadeo de la lámpara
for dt in (0.0, 0.14, 0.2):
    m = int(0.09 * SR)
    am.add(filt(np.sign(np.sin(2 * np.pi * 118 * tm(m))) * np.exp(-tm(m) * 26) + rng.standard_normal(m) * np.exp(-tm(m) * 220), 200, 6000), MO["flicker"] + dt, 0.4, 0.2)
am.add(noise(1.5, 150, 1800, lambda x: np.sin(np.pi * x) ** 2), CA + 0.1, 0.5)  # la cámara sale por la vidriera


def step(g=1.0):
    m = int(0.2 * SR)
    t_ = tm(m)
    return (filt(rng.standard_normal(m) * np.exp(-t_ * 45), 200, 2600) * 1.1 + np.sin(2 * np.pi * 85 * t_) * np.exp(-t_ * 38) * 0.7 + filt(rng.standard_normal(m) * np.exp(-((t_ - 0.05) ** 2) / 0.0006), 2500, 9000) * 0.4) * g


# pasos: misma cuenta que src/story.ts (1,5 m/s, zancada de 1,45 m; frena en 9,6 s)
T_, x, last = CA + 0.9, 0.0, -1
while T_ < VU:
    v = 1.5 if T_ < 9.6 else max(0.0, 1.5 - 0.643 * (T_ - 9.6))
    x += v / 200
    s = int(x / 0.725)
    if s != last and v > 0.25:
        last = s
        am.add(step(min(1, 0.45 + (T_ - CA) / 5) * v / 1.5), T_, 0.8, np.interp(T_, [CA, AV], [-0.8, 0.2]))
    T_ += 1 / 200
T_ = MO["walkBack"] + 0.15
while T_ < SI - 0.15:
    am.add(step(1.05), T_, 0.8, 0.1)
    T_ += 0.41
# onda de cercanía: barrido que llega con un tono claro cuando toca a Andrés
L = MO["waveHit"] - MO["waveStart"]
m = int(L * SR)
u = np.linspace(0, 1, m)
am.add(np.sin(2 * np.pi * np.cumsum(180 + 420 * u**1.4) / SR) * np.sin(np.pi * u) ** 1.2 * 0.5 + filt(rng.standard_normal(m), 500, 4000) * u**2 * 0.5, MO["waveStart"], 0.55, 0)
am.add(sub(0.7, 150, 55, 6), MO["waveHit"], 0.8)
for q in (76, 83, 88):
    am.add(felt(q, 1.6, 1), MO["waveHit"], 0.3)
# sillón: giro y suspiro hidráulico
am.add(noise(1.3, 250, 1500, lambda x: np.sin(np.pi * x) ** 1.5), SI + 0.0, 0.45)
am.add(noise(0.5, 1800, 7000, lambda x: np.exp(-x * 5)), SI + 1.1, 0.22, -0.2)
am.add(noise(0.45, 400, 5000, lambda x: np.sin(np.pi * x) ** 2), MO["cardIn"] - 0.05, 0.4)
b = room(am.b, 1.1, 0.18, 5000)
save("ambiente.mp3", b * np.minimum(1, (DUR - tt) / 0.8)[:, None], 0.8)

# ════════ EFECTOS ════════
s = Track(1.6)
for at in (0.0, 0.21):
    m = int(0.14 * SR)
    t_ = tm(m)
    s.add(filt(np.sign(np.sin(2 * np.pi * 155 * t_)) * 0.5 + np.sin(2 * np.pi * 78 * t_), 60, 1800) * np.minimum(1, t_ / 0.008) * np.minimum(1, (0.14 - t_) / 0.02), at, 0.55)
s.add(felt(81, 1.3, 1.6), 0.05, 0.8, -0.15)
s.add(felt(88, 1.3, 1.6), 0.17, 0.9, 0.15)
save("notification.mp3", room(s.b, 0.9, 0.2, 6000), 0.9)

s = Track(1.9)
s.add(key_click(), 0, 1.6)
s.add(sub(0.25, 160, 70, 22), 0.01, 0.6)
s.add(noise(0.75, 180, 1100, lambda x: np.sin(np.pi * x) ** 1.4 * (1 + 0.4 * np.sin(x * 60))), 0.05, 0.8)
for at, q in ((0.38, 96), (0.47, 100), (0.6, 103), (0.78, 100)):
    s.add(felt(q, 1.1, 2), at, 0.4, 0.3)
save("door.mp3", room(s.b, 1.0, 0.3, 7000), 0.9)

s = Track(1.7)
s.add(sub(0.5, 210, 52, 9), 0, 1.3)
s.add(noise(0.06, 500, 7000, lambda x: np.exp(-x * 5)), 0, 1.0)
for i, q in enumerate((81, 85, 88, 93, 97, 100)):
    s.add(felt(q, 1.2, 1.8), 0.06 + i * 0.045, 0.33, -0.4 + i * 0.16)
save("stamp.mp3", room(s.b, 1.2, 0.28, 7000), 0.92)
