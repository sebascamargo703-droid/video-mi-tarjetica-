# Carrusel "¿Cuál tarjeta se llena más?"

7 láminas de 1080×1350 para Instagram (Remotion, un `<Still>` por lámina).

```bash
npm install
npx remotion studio            # previsualizar
node scripts/render.mjs        # exporta a PUBLICACIONES-MI-TARJETICA/26-carrusel-cual-se-llena-mas/
node scripts/render.mjs out 03 # solo la lámina 3
```

- `src/copy.ts`: textos, caption y fuentes de los estudios.
- `src/Slides.tsx`: diseño. `InkStamp` es el sello de tinta y `Tracker` la tira que se va llenando.
- Sin internet: `REMOTION_LOCAL_FONTS=1` delante del comando.
