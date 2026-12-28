"""Audio de "Lávame": música y efectos sintetizados con numpy, sin samples ni derechos de autor.

Genera en /public:
  musica.mp3   cumbia-pop a 104 BPM que sigue la historia (se calla en el "Sí… cómo no") y baja bajo la voz
  efectos.mp3  chirrido del dedo, latigazos, espuma, destellos, grillo, aviso, derrape, sello, confeti, tecleo

Los tiempos salen de src/voice.json (los mismos que usa src/timeline.ts). Uso: python3 scripts/make-audio.py
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
V = json.loads((ROOT / "src/voice.json").read_text())
DUR = V["duration"]
of = lambda i: [w for w in V["words"] if w["line"] == i]
L = lambda i: of(i)[0]["s"]
E = lambda i: of(i)[-1]["e"]
W = lambda i, k: of(i)[k]["s"]
T = dict(soy=L("soy") - 0.14, brilla=L("brillando") - 0.14, quince=L("quince") - 0.1, dias=E("quince") + 0.1, olvido=L("nosefue") - 0.2,
         cerca=L("cerca") - 0.15, aviso=L("sono") - 0.12, vuelta=L("vuelta") - 0.3, lavado=L("sello") - 0.35, cta=L("tienes") - 0.28)
M = dict(shine=W("brillando", 7), counterEnd=L("comono") - 0.35, ring=E("cerca") - 0.55, notif=W("sono", 3), un=W("falta", 2), stamp=W("sello", 7),
         rinse=L("apps"), premio=L("premio"), tu=W("premio", 5), type=W("comenta", 1), sent=E("comenta") + 0.12, queue=L("nosotras") - 0.5)
rng = np.random.default_rng(5)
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
def env(n, a, d):
    t = tm(n)
    return np.minimum(1, t / a) * np.exp(-t * d)


def noise(dur, lo, hi, d, a=0.002):
    n = int(dur * SR)
    return filt(rng.standard_normal(n), lo, hi) * env(n, a, d)


def kick():
    t = tm(int(0.28 * SR))
    return np.sin(2 * np.pi * np.cumsum(52 + 110 * np.exp(-t * 38)) / SR) * np.exp(-t * 13) + noise(0.28, 1500, 6000, 260) * 0.25


def tambora(open_=False):
    t = tm(int(0.32 * SR))
    f = 118 if open_ else 96
    return np.sin(2 * np.pi * np.cumsum(f + 46 * np.exp(-t * 30)) / SR) * np.exp(-t * (11 if open_ else 18)) + noise(0.32, 300, 2200, 60) * 0.3


def clap():
    n = int(0.22 * SR)
    x = np.zeros(n)
    for k, d in enumerate((0, 0.011, 0.021)):
        i = int(d * SR)
        x[i:] += (filt(rng.standard_normal(n), 900, 5200) * env(n, 0.001, 34 if k == 2 else 130))[: n - i]
    return x


def guache(dur, g=1.0):
    return noise(dur, 3800, 11000, 7 / dur, 0.008) * g


def bass(m, dur):
    n = int(dur * SR)
    t = tm(n)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 7) + 0.18 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14)
    return np.tanh(s * 1.3) * np.minimum(1, t / 0.006) * np.exp(-t * 2.2) * np.minimum(1, (dur - t) / 0.03)


def marimba(m, dur=0.7, v=1.0):
    n = int(dur * SR)
    t = tm(n)
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 6.5) + 0.34 * v * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 24) + 0.12 * v * np.sin(2 * np.pi * f * 9.6 * t) * np.exp(-t * 60)) * np.minimum(1, t / 0.0025)


def acordeon(notes, dur, bright=3000):
    n = int(dur * SR)
    t = tm(n)
    out = np.zeros(n)
    for m in notes:
        for d in (-0.004, 0.0045):
            p = (hz(m) * (1 + d) * t + rng.random()) % 1
            out += (2 * p - 1) * 0.6 + np.where(p < 0.32, 0.5, -0.24)
    out = filt(out, 250, bright)
    return out * np.minimum(1, t / 0.012) * np.minimum(1, (dur - t) / 0.03) / (len(notes) * 2)


def pluck(m, dur=0.5):
    n = int(dur * SR)
    t = tm(n)
    f = hz(m)
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3.2 * k)) / k for k in range(1, 8)) * np.minimum(1, t / 0.002)


def save(name, s, peak):
    s = s / max(1e-9, np.abs(s).max()) * peak
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "a.wav"
        with wave.open(str(w), "wb") as f:
            f.setnchannels(2), f.setsampwidth(2), f.setframerate(SR)
            f.writeframes((np.clip(s, -1, 1) * 32767).astype(np.int16).tobytes())
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-b:a", "224k", "-ar", "48000", str(ROOT / "public" / name)], check=True)
    print("ok", name, f"{len(s) / SR:.1f} s")


# ── música ──
BPM = 104
B = 60 / BPM
CH = {"C": (36, (60, 64, 67)), "G": (43, (59, 62, 67)), "Am": (45, (60, 64, 69)), "F": (41, (60, 65, 69)), "Dm": (38, (62, 65, 69)), "E7": (40, (59, 62, 68))}
MEL = [(0, 76), (0.5, 79), (1, 81), (1.5, 79), (2.5, 76), (3, 74), (3.5, 72), (4, 74), (4.5, 76), (5, 74), (6, 71), (6.5, 74), (7, 79),
       (8, 81), (8.5, 84), (9, 83), (9.5, 81), (10.5, 79), (11, 76), (12, 77), (12.5, 76), (13, 74), (14, 72), (14.5, 74), (15, 76)]


def cumbia(tr, t0, t1, prog, level=1.0, drums=True, mel=True, acc=True, dry=None):
    """Cumbia-pop: bajo en 1-3-4, guache largo-corto-corto, tambora y acordeón en el contratiempo."""
    beat = 0
    while t0 + beat * B < t1 - 0.02:
        t = t0 + beat * B
        root, tri = CH[prog[(beat // 4) % len(prog)]]
        q = beat % 4
        cut = lambda s, at: s[: max(0, int((t1 - at) * SR))]
        if q in (0, 2, 3):
            m = root if q == 0 else root + 7 if q == 2 else root + 12
            tr["bass"].add(cut(bass(m if m < 52 else m - 12, B * (1.6 if q == 0 else 0.9)), t), t, 0.5 * level)
        if drums:
            if q % 2 == 0:
                tr["dr"].add(kick(), t, 0.6 * level)
            tr["dr"].add(tambora(q == 3), t + B / 2, 0.28 * level, 0.15)
            if q % 2 == 1:
                tr["dr"].add(clap(), t, 0.34 * level, -0.1)
            for o, d, g in ((0, 0.2, 0.9), (0.5, 0.07, 0.6), (0.75, 0.07, 0.75)):
                tr["dr"].add(guache(d, g), t + o * B, 0.17 * level, 0.35)
        if acc:
            tr["ac"].add(acordeon(tri, B * 0.3), t + B / 2, 0.36 * level, -0.25)
        for o, k in ((0, 0), (0.5, 1), (0.75, 2)):
            tr["pl"].add(pluck(tri[k] + 12, 0.35), t + o * B, 0.1 * level, 0.3)
        beat += 1
    if mel:
        for lap in range(8):
            for b, m in MEL:
                t = t0 + (b + lap * 16) * B
                if t < t1 - 0.1:
                    tr["ml"].add(marimba(m), t, 0.3 * level, 0.1)
                    tr["ml"].add(marimba(m - 12), t, 0.1 * level, -0.2)


def musica():
    tr = {k: Track(DUR + 0.5) for k in ("bass", "dr", "ac", "pl", "ml", "fx")}
    # 1. gancho: solo bajo cómico y marimba, deja oír el chirrido
    for i, (m, d) in enumerate([(48, 0), (43, 1), (45, 2), (47, 3), (48, 4), (52, 5), (50, 5.5), (47, 6)]):
        tr["bass"].add(bass(m - 12, 0.32), 0.0 + d * B, 0.45)
        tr["ml"].add(marimba(m + 12, 0.4), 0.0 + d * B + B / 2, 0.2)
    # 2-4. recuerdo feliz
    cumbia(tr, T["soy"], T["brilla"], ["G"], 0.72, drums=True, mel=False)
    cumbia(tr, T["brilla"], T["dias"], ["C", "F", "G", "C"], 0.95)
    # 5. tictac de los meses, cada vez más cansado
    n = 14
    for i in range(n):
        t = T["dias"] + (M["counterEnd"] - T["dias"]) * i / n
        tr["dr"].add(noise(0.05, 2500, 7000, 120), t, 0.5, -0.3 if i % 2 else 0.3)
        tr["ml"].add(marimba(84 - i * 1.6, 0.35), t, 0.34)
        tr["bass"].add(bass(48 - (i // 2), 0.16), t, 0.26)
    # (silencio incómodo en "Sí… cómo no": la música se apaga del todo)
    # 6. radio del carro
    r = {k: Track(DUR + 0.5) for k in tr}
    cumbia(r, T["olvido"] + 0.05, L("olvido") - 0.05, ["C", "G"], 1.0)
    radio = sum(x.b for x in r.values())
    radio = np.stack([filt(radio[:, c], 420, 2600) for c in (0, 1)], 1)
    tr["fx"].b += np.tanh(radio * 2.2) * 0.34
    # 7. algo va a pasar
    for i, m in enumerate((57, 60, 64, 69, 72, 76, 81, 84)):
        tr["ml"].add(marimba(m, 0.8), T["cerca"] + 0.1 + i * B / 2, 0.16 + 0.02 * i)
    tr["bass"].add(bass(33, 1.9), T["cerca"], 0.4)
    # 8. aviso: pulso suspendido mientras se lee
    for i in range(int((T["vuelta"] - M["notif"] - 0.35) / (B / 2))):
        tr["pl"].add(pluck((67, 74, 71, 74)[i % 4], 0.3), M["notif"] + 0.35 + i * B / 2, 0.2, 0.25 * (-1) ** i)
        if i % 4 == 0:
            tr["bass"].add(bass(43, 0.5), M["notif"] + 0.35 + i * B / 2, 0.34)
    # 9-10. ¡dio la vuelta! → fiesta completa
    cumbia(tr, T["vuelta"] + 0.05, M["premio"] - 0.02, ["C", "G", "Am", "F"], 1.12)
    cumbia(tr, M["premio"], T["cta"], ["C", "G"], 1.2)
    # 11. cierre
    cumbia(tr, T["cta"], M["queue"] + 0.1, ["F", "G"], 0.82, mel=False)
    for i, m in enumerate((72, 71, 69, 67)):  # carita triste
        tr["ml"].add(marimba(m, 0.8), W("nosotras", 1) + 0.12 + i * B * 0.5, 0.17)
    end = E("nosotras") + 0.18
    for m in (48, 60, 64, 67, 72, 76):
        tr["ml"].add(marimba(m + 12, 1.6), end, 0.2)
    tr["ac"].add(acordeon((60, 64, 67, 72), 0.9), end, 0.42)
    tr["bass"].add(bass(36, 1.3), end, 0.55)
    tr["dr"].add(kick(), end, 0.6)
    tr["dr"].add(clap(), end, 0.34)
    out = tr["bass"].b + room(tr["dr"].b, 0.6, 0.12, 6500) + room(tr["ac"].b, 1.0, 0.2) + room(tr["pl"].b, 1.0, 0.25) + room(tr["ml"].b, 1.3, 0.28, 6000) + tr["fx"].b
    out = np.tanh(out * 1.05)
    # baja bajo la voz
    e = np.repeat(np.array(V["env"], float), SR // 30)[: len(out)]
    e = np.pad(e, (0, len(out) - len(e)))
    k = np.ones(int(0.22 * SR)) / int(0.22 * SR)
    duck = np.clip(np.convolve((e > 0.1).astype(float), k, "same") * 1.6, 0, 1)
    gain = 1 - 0.64 * duck
    f = np.ones(len(out))
    n = int(0.35 * SR)
    j = int(DUR * SR)
    f[j - n : j] = np.linspace(1, 0, n)
    f[j:] = 0
    save("musica.mp3", (out * (gain * f)[:, None])[: int(DUR * SR)], 0.86)


# ── efectos ──
def squeak(f0, f1, dur, g=1.0):
    n = int(dur * SR)
    t = tm(n)
    f = np.linspace(f0, f1, n) * (1 + 0.035 * np.sin(2 * np.pi * 31 * t) + 0.02 * filt(rng.standard_normal(n), 5, 60) * 3)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return (s * 0.55 + filt(rng.standard_normal(n), 1800, 5200) * 0.5) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.5 * g


def whoosh(dur, lo=300, hi=5200, peak=0.55):
    n = int(dur * SR)
    t = tm(n) / dur
    x = rng.standard_normal(n)
    a, b = filt(x, lo, 1400), filt(x, 1200, hi)
    sh = np.where(t < peak, (t / peak) ** 2, ((1 - t) / (1 - peak)) ** 1.6)
    return (a * (1 - sh * 0.4) + b * sh) * sh


def ding(m, dur=1.4):
    t = tm(int(dur * SR))
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)) * np.exp(-t * 4) * np.minimum(1, t / 0.002)


def pop_(f=700):
    t = tm(int(0.09 * SR))
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * t / 0.09)) / SR) * np.exp(-t * 42)


def horn(notes, dur):
    n = int(dur * SR)
    t = tm(n)
    s = sum(np.tanh(2.2 * np.sin(2 * np.pi * hz(m) * t)) + 0.3 * np.sin(6 * np.pi * hz(m) * t) for m in notes)
    return filt(s, 250, 3200) * np.minimum(1, t / 0.012) * np.minimum(1, (dur - t) / 0.03) / len(notes)


def engine(dur, f0, f1):
    n = int(dur * SR)
    f = np.linspace(f0, f1, n)
    p = np.cumsum(f) / SR
    s = sum(np.sin(2 * np.pi * p * k + k) / k for k in (1, 2, 3, 4, 6)) * (1 + 0.35 * np.sin(2 * np.pi * p / 2))
    return filt(s + rng.standard_normal(n) * 0.25, 45, 900)


def cricket(dur):
    n = int(dur * SR)
    t = tm(n)
    gate = ((t % 0.62) < 0.3) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 28 * t)))
    return np.sin(2 * np.pi * 4300 * t) * filt(gate, None, 300) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.1)


def efectos():
    x = Track(DUR + 0.5)
    w = Track(DUR + 0.5)  # con reverberación
    # escribe en el polvo: un chirrido por trazo
    for i, (a, d, f0, f1) in enumerate([(0.02, 0.12, 1250, 1700), (0.17, 0.15, 1800, 1200), (0.35, 0.09, 1300, 1900), (0.46, 0.16, 1100, 1950), (0.64, 0.17, 1900, 1250), (0.84, 0.14, 1400, 2150)]):
        x.add(squeak(f0, f1, d), a, 0.17, -0.3 + i * 0.12)
    x.add(engine(T["soy"], 27, 27) * 0.5, 0, 0.16)
    x.add(horn((67, 71), 0.09), 1.12, 0.1)
    x.add(squeak(900, 1500, 0.16), W("yo", 3) - 0.1, 0.1)
    # latigazos de cámara
    for k in ("soy", "dias", "cerca", "vuelta"):
        x.add(whoosh(0.42), T[k] - 0.24, 0.42)
    # olas de espuma
    for k in ("brilla", "lavado", "cta"):
        x.add(whoosh(0.85, 500, 9000, 0.4), T[k] - 0.36, 0.42)
        for i in range(12):
            x.add(pop_(500 + rng.random() * 900), T[k] + 0.02 + rng.random() * 0.5, 0.1, rng.uniform(-0.7, 0.7))
    x.add(engine(1.6, 34, 52) * np.linspace(0.2, 1, int(1.6 * SR)), M["shine"] - 1.9, 0.16)
    x.add(squeak(700, 520, 0.2), M["shine"] - 0.08, 0.16)
    for i, m in enumerate((84, 88, 91, 96)):
        w.add(ding(m, 1.2), M["shine"] + i * 0.075, 0.11, -0.4 + i * 0.25)
    w.add(ding(91, 0.7), W("quince", 3) - 0.02, 0.12)  # pulgar arriba
    # día y noche pasando
    for i in range(3):
        x.add(whoosh(0.5, 200, 2200, 0.5), T["dias"] + 0.12 + i * (M["counterEnd"] - T["dias"] - 0.12) / 3, 0.2, (-0.5, 0.5, 0)[i])
    x.add(kick(), M["counterEnd"], 0.5)
    x.add(cricket(T["olvido"] - M["counterEnd"] - 0.45), M["counterEnd"] + 0.3, 0.075, 0.35)
    # por dentro: motor y viento
    n = T["cerca"] - T["olvido"]
    x.add(engine(n, 42, 46), T["olvido"], 0.13)
    x.add(horn((60,), 0.13), L("olvido") - 0.06, 0.07)
    # onda de cercanía
    x.add(engine(T["aviso"] - T["cerca"], 44, 40), T["cerca"], 0.1)
    t = tm(int(0.9 * SR))
    w.add(np.sin(2 * np.pi * np.cumsum(420 + 420 * (t / 0.9) ** 2) / SR) * np.sin(np.pi * t / 0.9) ** 2, M["ring"] - 0.8, 0.1)
    for i, m in enumerate((79, 84)):
        w.add(ding(m, 1.0), M["ring"] + i * 0.1, 0.17)
    # aviso
    x.add(whoosh(0.35), T["aviso"] - 0.05, 0.22)
    for k in range(2):
        n = int(0.16 * SR)
        x.add(np.tanh(3 * np.sin(2 * np.pi * 172 * tm(n))) * np.hanning(n), M["notif"] + k * 0.22, 0.2)
    for i, m in enumerate((83, 88, 95)):
        w.add(ding(m, 1.5), M["notif"] + 0.02 + i * 0.09, 0.2)
    x.add(pop_(620), M["notif"] + 0.44, 0.22)
    w.add(ding(88, 0.6), M["un"], 0.13)
    # derrape
    x.add(horn((67, 71), 0.12), T["vuelta"] + 0.12, 0.12)
    x.add(horn((67, 71), 0.24), T["vuelta"] + 0.32, 0.12)
    n = T["lavado"] - T["vuelta"]
    x.add(engine(n, 48, 92), T["vuelta"], 0.2)
    m_ = int(1.0 * SR)
    t = tm(m_)
    skid = filt(np.sign(np.sin(2 * np.pi * np.cumsum(880 - 190 * t + 50 * np.sin(2 * np.pi * 9 * t)) / SR)) * 0.5 + rng.standard_normal(m_) * 0.9, 600, 3400)
    x.add(skid * np.sin(np.pi * t / 1.0) ** 0.7, T["vuelta"] + 0.55, 0.13)
    # lavado
    n = int((M["rinse"] - T["lavado"] - 0.12) * SR)
    t = tm(n)
    x.add(filt(rng.standard_normal(n), 900, 6000) * (0.55 + 0.45 * np.sin(2 * np.pi * 4.6 * t) ** 2) * np.minimum(1, t / 0.3) * np.minimum(1, (n / SR - t) / 0.3), T["lavado"], 0.06)
    x.add(whoosh(0.4), T["lavado"] + 0.42, 0.16)
    x.add(kick() * 1.2, M["stamp"], 0.75)
    x.add(noise(0.12, 200, 3000, 45), M["stamp"], 0.5)
    for i, m in enumerate((84, 88, 91, 96, 100)):
        w.add(ding(m, 1.2), M["stamp"] + 0.05 + i * 0.055, 0.14, -0.4 + i * 0.2)
    n = int(1.3 * SR)
    t = tm(n) / 1.3
    x.add(filt(rng.standard_normal(n), 1500, 9000) * np.sin(np.pi * t) ** 1.2, M["rinse"] + 0.3, 0.085)  # después del "Sin": antes lo tapaba
    # premio
    x.add(noise(0.5, 300, 7000, 12), M["premio"], 0.4)
    for i in range(3):
        x.add(pop_(480 + i * 120), M["premio"] - 0.1 + i * 0.17, 0.26)
    for i, m in enumerate((72, 76, 79, 84)):
        w.add(ding(m, 1.1), M["premio"] + 0.04 + i * 0.07, 0.12)
    w.add(ding(91, 0.9), M["tu"], 0.17)
    n = int(1.5 * SR)
    crowd = filt(rng.standard_normal(n) * (0.6 + 0.4 * filt(rng.standard_normal(n), 3, 14) * 12), 500, 2600)
    w.add(crowd * np.sin(np.pi * tm(n) / 1.5) ** 1.5, M["premio"] - 0.05, 0.07)
    # comentario
    x.add(pop_(520), L("comenta") - 0.1, 0.24)
    for i in range(9):
        x.add(noise(0.035, 1500, 6500, 150), M["type"] - 0.05 + i * 0.62 / 9, 0.32, rng.uniform(-0.2, 0.2))
    x.add(whoosh(0.3), M["sent"] - 0.05, 0.2)
    x.add(ding(88, 0.35) * np.linspace(1, 0, int(0.35 * SR)), M["sent"], 0.1)
    x.add(ding(93, 0.3) * np.linspace(1, 0, int(0.3 * SR)), M["sent"] + 0.08, 0.09)
    # llega la fila: pitos de distintos tonos
    x.add(engine(0.8, 60, 32), M["queue"] - 0.75, 0.06)
    for i, (a, ns, d) in enumerate([(0.1, (62, 66), 0.11), (0.34, (69, 73), 0.09), (0.47, (57, 61), 0.16)]):
        x.add(horn(ns, d), M["queue"] - 0.42 + a, 0.06, (-0.6, 0.6, 0.1)[i])
    for i, (a, ns) in enumerate([(0.0, (62, 66)), (0.16, (69, 73)), (0.3, (57, 61))]):
        x.add(horn(ns, 0.1), E("nosotras") + 0.42 + a, 0.07, (-0.6, 0.6, 0.1)[i])
    w.add(ding(96, 0.8), E("nosotras") + 1.0, 0.15)  # pica el ojo
    x.add(kick(), M["premio"], 0.4)
    out = x.b + room(w.b, 1.4, 0.3, 7000)
    save("efectos.mp3", np.tanh(out * 1.1)[: int(DUR * SR)], 0.8)


{"musica": musica, "efectos": efectos}[sys.argv[1]]() if len(sys.argv) > 1 else (musica(), efectos())
