import re
from pathlib import Path
R = Path(__file__).resolve().parent.parent
# Silencio (s) que se deja DESPUÉS de cada línea para que respire la animación.
GAPS = {"lavame": 0.05, "yo": 0.22, "soy": 0.3, "brillando": 0.35, "quince": 1.75, "comono": 0.5, "nosefue": 0.3, "olvido": 0.45, "cerca": 0.3,
        "sono": 0.3, "falta": 0.4, "vuelta": 1.0, "sello": 0.2, "apps": 0.25, "premio": 0.75, "tienes": 0.2, "comenta": 0.45, "nosotras": 1.7}
def lines():
    s = (R / "src/constants.ts").read_text()
    return re.findall(r'\{ id: "(\w+)", say: "([^"]*)" \}', s.split("export const SCRIPT")[1].split("] as const")[0])
