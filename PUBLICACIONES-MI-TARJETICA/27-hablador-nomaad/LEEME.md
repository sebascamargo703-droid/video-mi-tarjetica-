# Hablador de mostrador — NØMAAD

> **Estado: BORRADOR.** El QR que mandó el cliente **no se puede leer** (ningún lector lo abre: los datos
> del código están dañados; solo se alcanza a leer que empieza por `https://a…`). Por eso el QR del
> hablador lleva encima la marca roja "BORRADOR · QR POR CONFIRMAR". **No imprimir todavía.**
> Con el enlace correcto de la tarjeta (o un QR nuevo descargado del panel de Mi Tarjetica) se regenera en un minuto.

| Archivo | Para qué |
|---|---|
| `hablador-nomaad-A5.png` / `.pdf` | Hablador A5 vertical (148×210 mm, 300 ppp) para porta-hablador acrílico o mostrador |
| `hablador-nomaad-A4-2-por-hoja.png` / `.pdf` | Hoja A4 horizontal con 2 habladores A5 y línea de corte al centro |

Diseño: fondo negro con marco y letras de neón dorado (como el logo NØMAAD), logo arriba,
"Tarjeta de sellos digital · Junta sellos y gana premios", tira de sellos con premio al final, QR grande
y 3 pasos: apunta la cámara, guarda tu tarjeta en el celular, suma un sello en cada visita.
Pie: "Funciona con Mi Tarjetica · mitarjetica.com".

**Premio:** no se conoce todavía, así que el titular es genérico ("Junta sellos y gana premios").
Si el negocio lo define, se escribe en `premio` de `src/copy.ts` y el titular cambia a "Junta sellos y gana …".

**Imprimir:** al 100 % (sin "ajustar a la página"), en papel propalcote o cartulina de 250–300 g; mate o brillante.

## Poner el QR correcto
Desde `../../hablador-nomaad/`:
```bash
python3 scripts/qr-from-url.py "https://app.mitarjetica.com/<enlace-de-nomaad>"   # genera src/qr.ts y lo verifica
node scripts/render.mjs                                                          # vuelve a exportar PNG y PDF
```
Al generar el QR desde el enlace desaparece la marca de BORRADOR.
