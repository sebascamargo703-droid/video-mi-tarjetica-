# Carrusel "La silla vacía" — para barberías

`01.png` … `07.png` · 7 láminas de 1080×1350 (4:5) para el feed de Instagram, en orden.
`caption.txt` · texto de la publicación listo para pegar.
`vista-general.jpg` · las 7 láminas una al lado de la otra, para revisar rápido.

Cuenta en fotos fijas la historia del reel `24-video-silla-vacia`, con el mismo mundo 3D:

| # | Lámina | Qué muestra |
|---|---|---|
| 1 | **Portada** (verde) | "Esta silla era de Andrés…" + la silla vacía bajo la luz ámbar |
| 2 | Corte 1 | Escaneó el QR del espejo y guardó la tarjeta en el celular, sin app (tarjeta 1/10) |
| 3 | Cortes 2 al 9 | Cada vez que pagaba, el sello le llegaba solo (aviso "+1 sello · Vas 9 de 10" y tarjeta 9/10) |
| 4 | 2 meses después | "Y un día… dejó de venir": Andrés pasa frente a la barbería sin mirarla ("Última visita: hace 61 días") |
| 5 | Un viernes en la noche | Pasó cerca y le llegó el aviso "Te falta 1 corte para tu premio 🎁" |
| 6 | Esa misma noche | Se devolvió, la silla se llenó: tarjeta 10/10 y "¡Corte gratis!" |
| 7 | **Cierre** (verde) | "Que tu silla no se quede vacía" + 3 beneficios + QR a mitarjetica.com + "Comenta TARJETICA" |

El QR de las láminas 2 y 7 es real y abre https://mitarjetica.com.
La barbería y Andrés son ficticios.

**Cuándo publicarlo:** 2 o 3 días después del reel de la silla vacía, de 11 a. m. a 1 p. m.
Compártelo también en historias y responde cada comentario "TARJETICA" con el link.

Se genera desde `../../silla-vacia/` → `node scripts/render-carrusel.mjs` (textos en `src/carrusel/copy.ts`,
diseño en `src/carrusel/Carrusel.tsx`; en un servidor sin GPU: `REMOTION_GL=swangle node scripts/render-carrusel.mjs`).
