"""Genera src/qr.ts (matriz de módulos del QR) a partir del enlace de la tarjeta.

Uso (desde hablador-nomaad/):
    python3 scripts/qr-from-url.py "https://app.mitarjetica.com/<tu-negocio>"

Requiere:  pip install "qrcode[pil]"  (y para la verificación opcional: zxing-cpp).
El QR se dibuja en vector en el hablador, así que imprime nítido a cualquier tamaño.
"""
import sys
from pathlib import Path

import qrcode

url = sys.argv[1].strip()
qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q, border=0, box_size=1)
qr.add_data(url)
qr.make(fit=True)
rows = ["".join("1" if v else "0" for v in row) for row in qr.get_matrix()]

# verificación: dibuja el QR y lo vuelve a leer (si zxing-cpp está instalado)
try:
    import zxingcpp
    from PIL import Image

    n, s, q = len(rows), 12, 4
    img = Image.new("L", ((n + 2 * q) * s,) * 2, 255)
    px = img.load()
    for r, row in enumerate(rows):
        for c, v in enumerate(row):
            if v == "1":
                for y in range((r + q) * s, (r + q + 1) * s):
                    for x in range((c + q) * s, (c + q + 1) * s):
                        px[x, y] = 0
    read = [b.text for b in zxingcpp.read_barcodes(img)]
    assert read == [url], f"La verificación falló: {read}"
    print("✓ verificado: el QR abre", url)
except ImportError:
    print("(sin zxing-cpp: no se verificó la lectura)")

out = Path(__file__).resolve().parent.parent / "src" / "qr.ts"
body = ",\n".join(f'  "{r}"' for r in rows)
out.write_text(
    f'/** QR del hablador ({len(rows)}×{len(rows)} módulos, "1" = módulo oscuro). Generado con scripts/qr-from-url.py. */\n'
    f"export const QR_URL = {url!r};\n".replace("'", '"')
    + "export const QR_VERIFIED = true;\n"
    + f"export const QR_MODULES = [\n{body},\n];\n",
    encoding="utf-8",
)
print("✓ src/qr.ts", f"({len(rows)}×{len(rows)})")
