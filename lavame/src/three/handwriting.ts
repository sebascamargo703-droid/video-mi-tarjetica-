/**
 * Letras de "dedo en el polvo": cada letra son trazos (polilíneas) en una caja de 1 de alto.
 * Sirve para dibujar el texto poco a poco y para saber dónde va la punta que escribe.
 */
type Pt = [number, number]; // x, y (y=0 arriba, 1 abajo)
const curve = (f: (k: number) => Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const LETTERS: Record<string, { w: number; s: Pt[][] }> = {
  L: { w: 0.52, s: [[[0.04, 0.02], [0.0, 0.5], [0.03, 0.98], [0.5, 0.95]]] },
  A: { w: 0.72, s: [[[0.0, 1.0], [0.35, 0.0], [0.7, 1.0]], [[0.14, 0.66], [0.58, 0.63]]] },
  Á: { w: 0.72, s: [[[0.0, 1.0], [0.35, 0.02], [0.7, 1.0]], [[0.14, 0.66], [0.58, 0.63]], [[0.34, -0.12], [0.5, -0.34]]] },
  V: { w: 0.68, s: [[[0.0, 0.02], [0.35, 1.0], [0.68, 0.0]]] },
  M: { w: 0.86, s: [[[0.0, 1.0], [0.06, 0.0], [0.42, 0.68], [0.78, 0.0], [0.86, 1.0]]] },
  E: { w: 0.54, s: [[[0.52, 0.02], [0.03, 0.04], [0.0, 0.97], [0.54, 0.96]], [[0.02, 0.49], [0.43, 0.47]]] },
  É: { w: 0.54, s: [[[0.52, 0.02], [0.03, 0.04], [0.0, 0.97], [0.54, 0.96]], [[0.02, 0.49], [0.43, 0.47]], [[0.24, -0.12], [0.4, -0.32]]] },
  Y: { w: 0.64, s: [[[0.0, 0.0], [0.32, 0.5]], [[0.64, 0.0], [0.32, 0.5], [0.3, 1.0]]] },
  O: { w: 0.74, s: [curve((k) => [0.37 - 0.37 * Math.sin(k * 6.5), 0.5 - 0.5 * Math.cos(k * 6.5)], 20)] },
  T: { w: 0.66, s: [[[0.0, 0.03], [0.66, 0.0]], [[0.34, 0.02], [0.32, 1.0]]] },
  B: { w: 0.58, s: [[[0.03, 0.0], [0.0, 1.0]], [...curve((k) => [0.02 + 0.46 * Math.sin(k * Math.PI), 0.48 * k], 10), ...curve((k) => [0.02 + 0.56 * Math.sin(k * Math.PI), 0.48 + 0.51 * k], 10)]] },
  I: { w: 0.1, s: [[[0.05, 0.0], [0.04, 1.0]]] },
  N: { w: 0.68, s: [[[0.0, 1.0], [0.03, 0.0], [0.64, 1.0], [0.68, 0.0]]] },
  U: { w: 0.66, s: [[[0.0, 0.0], ...curve((k) => [0.33 - 0.33 * Math.cos(k * Math.PI), 0.62 + 0.38 * Math.sin(k * Math.PI)], 10), [0.66, 0.0]]] },
  D: { w: 0.66, s: [[[0.02, 0.0], [0.0, 1.0]], curve((k) => [0.01 + 0.64 * Math.sin(k * Math.PI), k], 12)] },
  " ": { w: 0.34, s: [] },
};
const GAP = 0.2;

export const layout = (text: string) => {
  const strokes: Pt[][] = [];
  let x = 0;
  for (const ch of text) {
    const l = LETTERS[ch] ?? LETTERS[" "];
    for (const s of l.s) strokes.push(s.map(([a, b]) => [x + a, b] as Pt));
    x += l.w + GAP;
  }
  return { strokes, width: Math.max(0.1, x - GAP) };
};
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const len = (s: Pt[]) => s.slice(1).reduce((n, p, i) => n + dist(s[i], p), 0);

/** Trazos visibles con el avance `k` (0..1) y posición de la punta que escribe. */
export const written = (text: string, k: number) => {
  const { strokes, width } = layout(text);
  const HOP = 0.28; // tiempo que tarda la punta en saltar al siguiente trazo
  const total = strokes.reduce((n, s) => n + len(s) + HOP, 0) - HOP;
  let left = Math.max(0, Math.min(1, k)) * total;
  const out: Pt[][] = [];
  let tip: Pt = strokes[0]?.[0] ?? [0, 0];
  let down = false;
  for (let i = 0; i < strokes.length; i++) {
    const s = strokes[i];
    if (left <= 0) break;
    const partial: Pt[] = [s[0]];
    down = true;
    for (let j = 1; j < s.length; j++) {
      const d = dist(s[j - 1], s[j]);
      if (left >= d) {
        partial.push(s[j]);
        left -= d;
        tip = s[j];
      } else {
        const f = left / d;
        tip = [s[j - 1][0] + (s[j][0] - s[j - 1][0]) * f, s[j - 1][1] + (s[j][1] - s[j - 1][1]) * f];
        partial.push(tip);
        left = 0;
        break;
      }
    }
    out.push(partial);
    if (left > 0 && i < strokes.length - 1) {
      const n = strokes[i + 1][0];
      const f = Math.min(1, left / HOP);
      const e = s[s.length - 1];
      tip = [e[0] + (n[0] - e[0]) * f, e[1] + (n[1] - e[1]) * f - Math.sin(f * Math.PI) * 0.12];
      down = false;
      left -= HOP;
    }
  }
  return { strokes: out, width, tip, down };
};
