# Carrusel "5 trucos para que tus clientes sí llenen la tarjeta de sellos"

`01.png` … `07.png` · 7 láminas de 1080×1350 (4:5) para el feed de Instagram, en orden.
`caption.txt` · texto de la publicación con las fuentes, listo para pegar.
`vista-general.jpg` · las 7 láminas juntas, para revisar rápido.

Carrusel educativo, pensado para que lo **guarden y lo compartan** (sirve para cualquier negocio):

| # | Lámina | Qué dice |
|---|---|---|
| 1 | **Portada** (verde) | "5 trucos para que tus clientes sí llenen la tarjeta de sellos" |
| 2 | Truco 1 | **Regala los primeros sellos.** Lavadero: 8 casillas vacías → 19 % la completó; 10 casillas con 2 regaladas → 34 % (las dos pedían 8 lavados) |
| 3 | Truco 2 | **Que el premio se vea cerca:** 20 sellos da pereza; entre 6 y 10 se siente alcanzable |
| 4 | Truco 3 | **Premia con algo que de verdad quieran:** ejemplos por negocio (café, barbería, lavadero, repostería, mascotas) |
| 5 | Truco 4 | **Muéstrales cuánto les falta:** entre más cerca del premio, más seguido compran |
| 6 | Truco 5 | **Recuérdaselo en el momento justo:** aviso cuando pasa cerca de tu negocio |
| 7 | **Cierre** (verde) | "Mi Tarjetica te ayuda con los 5" + QR a mitarjetica.com + "Comenta TARJETICA" + "Guarda este post" |

## Fuentes (reales, citadas en las láminas 2 y 5 y en el caption)
- Truco 1: Nunes, J. y Drèze, X. (2006). *The Endowed Progress Effect: How Artificial Advancement Increases Effort.*
  Journal of Consumer Research, 32(4). Estudio en un lavadero de carros: 19 % vs. 34 % de tarjetas completadas.
- Truco 4: Kivetz, R., Urminsky, O. y Zheng, Y. (2006). *The Goal-Gradient Hypothesis Resurrected.*
  Journal of Marketing Research, 43(1). En un café con tarjeta de sellos, los clientes compraban más seguido a medida
  que se acercaban al premio.

Los trucos 2, 3 y 5 son recomendaciones prácticas, no cifras de un estudio.
El QR de la lámina 7 es real y abre https://mitarjetica.com. "Café Origen" es un negocio de ejemplo.

**Cuándo publicarlo:** martes o jueves, de 11 a. m. a 1 p. m. Es un post para guardar: en historias, compártelo con
"📌 Guárdalo para cuando armes tu tarjeta".

Se genera desde `../../carrusel-trucos/` → `node scripts/render.mjs` (textos en `src/copy.ts`, diseño en `src/Slides.tsx`).
