# Hablador NØMAAD (A5, 300 ppp)

Hablador de mostrador para NØMAAD con su logo y el QR de su tarjeta de sellos de Mi Tarjetica.
Remotion `<Still>`: `Hablador` (A5 1748×2480) y `DosPorHoja` (A4 horizontal 3508×2480, 2 copias).

```bash
npm install
python3 scripts/qr-from-url.py "https://app.mitarjetica.com/<enlace>"  # QR vectorial verificado → src/qr.ts
node scripts/render.mjs        # PNG + PDF en PUBLICACIONES-MI-TARJETICA/27-hablador-nomaad/
npx remotion studio            # previsualizar
```

- `src/copy.ts`: textos (y el premio, cuando el negocio lo defina).
- `src/Hablador.tsx`: diseño. El QR actual está dañado de origen y no abre (ver `src/qr.ts`): falta el enlace.
- `public/nomaad-logo.png`: logo del cliente (recortado del archivo que envió).
- `scripts/qr-from-url.py` necesita `pip install "qrcode[pil]"` (y `zxing-cpp` para verificar la lectura).
