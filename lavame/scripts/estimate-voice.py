"""Tiempos ESTIMADOS de la voz (solo para armar la animación antes de grabar).
La versión real la escribe scripts/import-voice.py con las palabras de la grabación."""
import json, re
from pathlib import Path
R = Path(__file__).resolve().parent.parent
from voice_lib import lines, GAPS
t, words = 0.05, []
for i, (id_, say) in enumerate(lines()):
    for w in re.sub(r"\[[^\]]*\]", " ", say).split():
        d = 0.09 + 0.062 * len(re.sub(r"\W", "", w))
        words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "line": id_})
        t += d + (0.28 if "..." in w else 0.12 if w[-1] in ",:" else 0.03)
    t += GAPS.get(id_, 0.2) + (0.6 if "[sighs]" in say else 0)
dur = t + 1.0
env = [0.0] * int(dur * 30 + 1)
import math
for w in words:
    for f in range(int(w["s"] * 30), int(w["e"] * 30) + 1):
        env[f] = round(0.35 + 0.5 * abs(math.sin(f * 0.9)), 2)
(R / "src/voice.json").write_text(json.dumps({"estimated": True, "duration": round(dur, 3), "words": words, "env": env}, ensure_ascii=False))
print("estimado:", round(dur, 1), "s")
