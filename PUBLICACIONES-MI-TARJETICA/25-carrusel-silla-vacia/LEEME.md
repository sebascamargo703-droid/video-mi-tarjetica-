# Carrusel "La silla vacía" (barberías) · versión 2

`01.png` a `07.png`, 1080×1350, en orden. `caption.txt`, texto listo para pegar. `vista-general.jpg`, para revisar.

La historia del reel 24 contada como película: escena 3D a pantalla completa, un titular y la fecha u hora.

| # | Hora | Titular |
|---|---|---|
| 1 | | Esta silla era de Andrés. 61 días sin venir. |
| 2 | Día 30 | No fue por el corte. Se le olvidó. |
| 3 | Día 45 | Y le faltaba uno solo. (tarjeta 9/10) |
| 4 | Día 61, 8:47 p. m. | Pasó a media cuadra. (le llega el aviso) |
| 5 | 8:48 p. m. | Se devolvió. |
| 6 | 8:52 p. m. | El corte 10 fue gratis. El 11 ya lo pagó. |
| 7 | | ¿Quién falta en tu silla? Comenta TARJETICA |

Andrés y la barbería son un ejemplo, y el caption lo dice.

Se genera desde `../../silla-vacia/`: textos en `src/carrusel/copy.ts`, diseño en `src/carrusel/Carrusel.tsx`,
`SCALE=2 node scripts/render-carrusel.mjs <carpeta>` y se reduce a 1080×1350 (sin GPU: `REMOTION_GL=swangle`).
La versión anterior está en el commit 25b7992.
