# Carrusel "5 trucos para que tus clientes sí llenen la tarjeta de sellos"

7 láminas de 1080×1350 para Instagram, hechas con Remotion (`<Still>` por lámina).

```bash
npm install
npx remotion studio            # previsualizar
node scripts/render.mjs        # exporta 01–07.png a PUBLICACIONES-MI-TARJETICA/26-carrusel-5-trucos/
node scripts/render.mjs out 03 # solo la lámina 3, en ./out
```

- `src/copy.ts`: todos los textos, el caption y las fuentes de los estudios.
- `src/Slides.tsx`: diseño de las láminas (portada y cierre en verde de marca, láminas intermedias en blanco).
- `src/qr.ts`: QR real a https://mitarjetica.com.
- Sin internet: `REMOTION_LOCAL_FONTS=1 node scripts/render.mjs` (usa las fuentes de `public/fonts/`).
