import type { LineId } from "./constants";
import { VIDEO } from "./constants";
import voice from "./voice.json";

/** Todo el montaje sale de la voz: cambia la grabación y las tomas se reacomodan solas. */
export type Word = { w: string; s: number; e: number; line: string };
export const WORDS = voice.words as Word[];
const env = voice.env as number[];
export const DURATION = voice.duration;
export const FRAMES = Math.round(DURATION * VIDEO.fps);

const of = (id: LineId) => WORDS.filter((w) => w.line === id);
export const L = (id: LineId) => of(id)[0].s;
export const E = (id: LineId) => of(id)[of(id).length - 1].e;
export const W = (id: LineId, i: number) => of(id)[i].s;

/** Apertura de la boca (0..1) según el volumen real de la voz. */
export const voiceAt = (t: number) => {
  const f = t * VIDEO.fps;
  const a = Math.max(0, Math.floor(f));
  const g = (i: number) => env[Math.max(0, Math.min(env.length - 1, i))] ?? 0;
  const k = f - a;
  return Math.min(1, 0.25 * g(a - 1) + (0.6 - 0.15 * k) * g(a) + (0.15 + 0.15 * k) * g(a + 1));
};

/** Inicio de cada toma (s). */
export const T = {
  hook: 0,
  soy: L("soy") - 0.14,
  brilla: L("brillando") - 0.14,
  quince: L("quince") - 0.1,
  dias: E("quince") + 0.1,
  olvido: L("nosefue") - 0.2,
  cerca: L("cerca") - 0.15,
  aviso: L("sono") - 0.12,
  vuelta: L("vuelta") - 0.3,
  lavado: L("sello") - 0.35,
  cta: L("tienes") - 0.28,
} as const;

/** Momentos dentro de las tomas. */
export const M = {
  written: 1.0, // termina de escribir LÁVAME
  shine: W("brillando", 7),
  counterEnd: L("comono") - 0.35,
  deadpan: L("comono"),
  ring: E("cerca") - 0.55, // la onda toca la camioneta
  notif: W("sono", 3), // "celular"
  un: W("falta", 2), // "UN"
  stamp: W("sello", 7), // "sello"
  rinse: L("apps"),
  premio: L("premio"),
  tu: W("premio", 5), // "tú"
  type: W("comenta", 1), // "TARJETICA"
  queue: L("nosotras") - 0.5,
  honk: E("nosotras") + 0.42, // los tres pitan y luego ella pica el ojo
} as const;

export const cutsFoam = [T.brilla, T.lavado, T.cta];
export const cutsWhip = [T.soy, T.dias, T.cerca, T.vuelta];
