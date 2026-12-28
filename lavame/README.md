# Lávame: reel 3D para lavaderos (mitarjetica.com)

Video vertical 1080×1920, 30 fps, 41 s. Una camioneta empolvada cuenta su historia con voz paisa: el dueño prometió volver
al lavadero en quince días y se le olvidó, hasta que pasó cerca y el celular le avisó.

Remotion + @remotion/three. Todo el 3D es procedural: no hay modelos, fotos ni logos externos.

## Comandos

```bash
npm install
npx remotion studio                                                     # ver y editar
npx remotion render Lavame out/lavame.mp4 --codec=h264 --crf=17         # sin GPU: agregar --gl=swangle
npx remotion still Portada out/portada.png
bash scripts/render-tramos.sh out/lavame.mp4                             # lo mismo en 3 tramos a la vez, para servidores sin GPU
bash scripts/master-audio.sh out/lavame.mp4 salida.mp4                  # versión para publicar: -14 LUFS y color BT.709
```

## Qué editar

- `src/constants.ts`: guion, nombre del negocio, aviso, premios, colores y volúmenes.
- `src/story.tsx`: las 11 tomas (cámara, gestos y qué hay en escena).
- Los tiempos **no** se escriben a mano: salen de `src/voice.json`, o sea de la voz.

## Cambiar la voz

1. Genera el audio con el texto de `SCRIPT` (`say` de cada línea, en orden). La voz actual es "Mariana - La amiga paisa"
   (ElevenLabs, modelo v4), en una sola toma.
2. Guarda las palabras con sus tiempos en un JSON: `[{"text": "Lávame.", "start": 0, "end": 0.88}, …]`.
3. `python3 scripts/import-voice.py voz.mp3 palabras.json` crea `public/voz.mp3` y `src/voice.json`. La boca, los subtítulos
   y las tomas se acomodan solos.
4. `python3 scripts/make-audio.py` vuelve a sincronizar la música y los efectos.

`scripts/estimate-voice.py` crea tiempos aproximados para trabajar sin grabación.

**Licencia:** el plan gratis de ElevenLabs no permite uso comercial. Para publicidad, generar la voz con un plan de pago.
