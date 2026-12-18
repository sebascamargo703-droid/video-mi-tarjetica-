# Hablador de mostrador — NØMAAD

| Archivo | Para qué |
|---|---|
| `hablador-nomaad-A5.png` / `.pdf` | Hablador A5 vertical (148×210 mm, 300 ppp) para porta-hablador acrílico o mostrador |
| `hablador-nomaad-A4-2-por-hoja.png` / `.pdf` | Hoja A4 horizontal con 2 habladores A5 y línea de corte al centro |

**Diseño (línea premium):** negro profundo con filete dorado fino doble; el logo de neón de NØMAAD es el
único elemento que brilla. Debajo: filete con rombo, "PROGRAMA DE FIDELIDAD", titular "Junta sellos y gana
**premios**", tira de sellos dorados con el regalo al final, el QR grande al centro en tarjeta blanca
("Escanea con la cámara de tu celular"), 3 pasos con íconos de línea, "GRATIS · SIN DESCARGAR APPS" y
"Funciona con Mi Tarjetica · mitarjetica.com".

**QR:** es una copia vectorial exacta del QR que envió el cliente (0 diferencias módulo a módulo), que el
cliente confirmó como el real. En nuestras pruebas ningún lector automático pudo abrirlo, así que
**antes de imprimir varios, escanéalo con el celular** (desde la pantalla o una hoja de prueba) y confirma
que abre la tarjeta de NØMAAD. Si no abre, descarga el QR del panel de Mi Tarjetica o copia el enlace y corre
`python3 scripts/qr-from-url.py "<enlace>"` en `../../hablador-nomaad/`.

**Premio:** el titular es genérico ("gana premios"). Si el negocio lo define, se escribe en `premio` de
`src/copy.ts` y el titular cambia a "Junta sellos y gana …".

**Imprimir:** al 100 % (sin "ajustar a la página"), en propalcote o cartulina de 250–300 g, mate se ve más premium.

Se genera desde `../../hablador-nomaad/` → `node scripts/render.mjs`.
