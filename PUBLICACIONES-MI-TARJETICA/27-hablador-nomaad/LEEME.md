# Hablador de mostrador NØMAAD · versión 3

> **NO IMPRIMIR TODAVÍA: el QR no abre en ningún celular.** Es una copia exacta de la imagen que envió el cliente, pero esa
> imagen trae dañada la franja central: 14 de los 32 datos del primer bloque llegaron cambiados y este QR solo corrige 9.
> La corrección de errores del propio código demuestra que el enlace original empieza por
> `https://app.mitarjetica.com/no` y tiene 50 caracteres en total. El resto no se puede recuperar.
> Falta el enlace completo, copiado del panel de Mi Tarjetica.

| Archivo | Uso |
|---|---|
| `hablador-nomaad-A5` (.png, .pdf) | A5 vertical, 148×210 mm, 300 ppp, para porta-hablador |
| `hablador-nomaad-A4-2-por-hoja` (.png, .pdf) | A4 horizontal con 2 habladores y línea de corte |

Tres cosas: el logo, "Junta sellos y gana premios" y el QR (67 mm, con margen blanco reglamentario). Texto mínimo de 11 pt.

Con el enlace, desde `../../hablador-nomaad/`:
```bash
python3 scripts/qr-from-url.py "<enlace>"   # genera el QR y comprueba que se lea
node scripts/render.mjs                      # vuelve a exportar PNG y PDF
```
El premio se cambia en `premio`, en `src/copy.ts`. Imprimir al 100 %, en cartulina mate de 250 a 300 g.
