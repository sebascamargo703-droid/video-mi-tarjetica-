# Post de NØMAAD

Post de Instagram (1080×1350). La escena se ilumina en Blender (Cycles) y Remotion hace la pantalla del celular y el cierre.

```bash
npm install
npx remotion still Pantalla escena/pantalla.png             # pantalla del celular
pip install bpy==4.5.18                                       # Blender como módulo; pide Python 3.11
python escena/escena.py public/escena.png 1 180               # escena final (unos 10 min en 4 núcleos)
python escena/escena.py prueba.png 0.6 32                     # prueba rápida; un 4.º dato x0,y0,x1,y1 recorta
npx remotion still Post out/post-nomaad.png
```

- Textos del celular: `src/copy.ts`. Textos de la pared, tamaños y colores: `escena/escena.py`, sección "letreros".
- Para otro negocio: cambiar `escena/nomaad-neon.png` (logo claro sobre negro) y `public/nomaad-emblema.png`.
- Las posiciones de la pared están en píxeles del post, así que se ubican igual que en un diseño plano.
