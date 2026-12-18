/**
 * Textos del hablador de NØMAAD. Cambia aquí sin tocar el diseño.
 * `premio`: cuando el negocio defina su premio, escríbelo (p. ej. "un cóctel de la casa")
 * y aparece en el titular; si queda vacío se usa el titular genérico.
 */
export const COPY = {
  kicker: "TARJETA DE SELLOS DIGITAL",
  premio: "",
  titleGeneric: ["JUNTA SELLOS", "Y GANA PREMIOS"],
  titleWithPrize: (premio: string) => ["JUNTA SELLOS", `Y GANA ${premio.toUpperCase()}`],
  stampsHint: "Cada visita suma un sello",
  scan: "¡Escanéame!",
  steps: ["Apunta la cámara al código", "Guarda tu tarjeta en el celular", "Suma un sello en cada visita"],
  free: "Es gratis y no instalas ninguna app",
  poweredBy: "Funciona con",
  site: "mitarjetica.com",
} as const;
