/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONSTANTES EDITABLES: "Lávame" (reel para lavaderos, mitarjetica.com)
 *  Textos, negocio, colores y audio. Los tiempos salen de la voz (src/voice.json).
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type V3 = [number, number, number];

export const VIDEO = { width: 1080, height: 1920, fps: 30 } as const;
/** Zona segura para la interfaz de TikTok / Reels (px). */
export const SAFE = { top: 150, bottom: 380, side: 72 } as const;

/**
 * GUION. Lo dice la camioneta en primera persona. Cada línea es una toma.
 * `say` es lo que se manda a la voz (con acotaciones en inglés entre corchetes);
 * los subtítulos salen de las palabras reales de src/voice.json.
 */
export const SCRIPT = [
  { id: "lavame", say: "Lávame. [sighs]" },
  { id: "yo", say: "Sí, lo escribí yo." },
  { id: "soy", say: "Soy la camioneta de Julián." },
  { id: "brillando", say: "Hace tres meses salí de tu lavadero... [proudly] brillando." },
  { id: "quince", say: "Y Julián dijo: en quince días volvemos." },
  { id: "comono", say: "[sarcastic] Sí... cómo no." },
  { id: "nosefue", say: "[softly] No se fue a otro lavadero." },
  { id: "olvido", say: "Se le olvidó." },
  { id: "cerca", say: "[curious] Hasta que hoy pasamos cerca..." },
  { id: "sono", say: "y le sonó el celular:" },
  { id: "falta", say: "te falta UN lavado para tu premio." },
  { id: "vuelta", say: "[excited] ¡Y dio la vuelta!" },
  { id: "sello", say: "[happy] Con Mi Tarjetica, cada lavado es un sello en el celular." },
  { id: "apps", say: "Sin descargar apps." },
  { id: "premio", say: "Y el premio lo escoges tú." },
  { id: "tienes", say: "[warmly] ¿Tienes un lavadero?" },
  { id: "comenta", say: "Comenta TARJETICA." },
  { id: "nosotras", say: "[pleading] Hazlo por nosotras." },
] as const;
export type LineId = (typeof SCRIPT)[number]["id"];

/** Palabras que se pintan de color en los subtítulos. */
export const HIGHLIGHT = ["Lávame", "yo", "brillando", "quince", "olvidó", "cerca", "UN", "vuelta", "sello", "premio", "TARJETICA", "nosotras"];

export const BUSINESS = {
  name: "Lavadero La Espuma",
  signTop: "LAVADERO",
  signMain: "La Espuma",
  notifApp: "MI TARJETICA",
  notifTitle: "🫧 Lavadero La Espuma",
  notifBody: "Te falta 1 lavado para tu premio 🎁",
  clock: "5:42",
  date: "viernes, 15 de enero",
  stampsTotal: 8,
  cardSubtitle: "Tarjeta de sellos",
  rewardFooter: "Tu premio al completar",
  rewardDone: "¡Premio listo!",
} as const;

export const TEXTS = {
  plate: "JULI 15",
  counter: "DÍA",
  noApps: "Sin descargar apps",
  rewards: ["Un descuento", "Un lavado", "Lo que tú quieras"],
  comment: "TARJETICA",
  commentHint: "Escribe un comentario…",
} as const;

export const COLORS = {
  // marca
  green: "#0E5244",
  mint: "#8DE3C0",
  cream: "#F6F2EA",
  amber: "#FFB84D",
  sunny: "#FFD84A",
  ink: "#0C1F1B",
  // cielo del atardecer
  skyTop: "#3B2A6B",
  skyMid: "#E0607A",
  skyLow: "#FFB36B",
  haze: "#F2A07A",
  sun: "#FFE2A8",
  // carro
  car: "#12B8A0",
  carDark: "#0B7D70",
  glass: "#16323A",
  rubber: "#1B1C22",
  rim: "#DDE3E8",
  dust: "#A98A63",
  dustDark: "#7C6245",
  // gente
  skin: "#C98A5E",
  skinB: "#9A6240",
  hair: "#21140E",
  shirt: "#F4C542",
  jeans: "#33507F",
  apron: "#0E5244",
  // calle
  road: "#4B4456",
  walk: "#B9A79F",
  line: "#F3E3C6",
} as const;

export const AUDIO = {
  voice: { file: "voz.mp3", volume: 1 },
  music: { file: "musica.mp3", volume: 0.46 },
  sfx: { file: "efectos.mp3", volume: 0.9 },
} as const;
