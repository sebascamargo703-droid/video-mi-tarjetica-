/**
 * Textos del hablador de NØMAAD. Cambia aquí sin tocar el diseño.
 * `premio`: cuando el negocio defina su premio, escríbelo (p. ej. "un cóctel de la casa")
 * y aparece en el titular; si queda vacío se usa el titular genérico.
 */
export const COPY = {
  kicker: "PROGRAMA DE FIDELIDAD",
  premio: "",
  /** Titular: la parte entre [corchetes] va en dorado. */
  titleGeneric: ["Junta sellos y", "gana [premios]"],
  titleWithPrize: (premio: string) => ["Junta sellos y gana", `[${premio}]`],
  stampsHint: "Cada visita suma un sello",
  scan: "Escanea con la cámara de tu celular",
  steps: ["Escanea\nel código", "Guarda tu tarjeta\nen el celular", "Suma un sello\nen cada visita"],
  free: "Gratis · Sin descargar apps",
  poweredBy: "Funciona con",
  site: "mitarjetica.com",
} as const;
