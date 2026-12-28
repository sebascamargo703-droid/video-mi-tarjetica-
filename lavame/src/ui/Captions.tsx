import React from "react";
import { COLORS, HIGHLIGHT, VIDEO } from "../constants";
import { FONT } from "../fonts";
import { pop } from "../motion";
import { T, type Word, WORDS } from "../timeline";

const clean = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const HI = new Set(HIGHLIGHT.map(clean));

/** Un renglón no debe terminar colgado en una de estas palabras. */
const WEAK = new Set("y el la lo los las un una de del en es que se le te tu mi al por con para a".split(" "));
/** Los subtítulos se van con su toma: ninguno se queda pegado en la siguiente. */
const CUTS = Object.values(T);
const leaves = (g: Word[]) => {
  const e = g[g.length - 1].e;
  return Math.min(e + 0.45, CUTS.find((c) => c > e - 0.05) ?? Infinity);
};

/** Grupos parejos (máx. 18 letras) que nunca mezclan dos frases ni dejan palabras sueltas. */
const MAX = 18;
const chars = (g: Word[]) => g.reduce((n, x) => n + x.w.length + 1, -1);
/** Ancho aproximado: las mayúsculas ocupan más. */
const width = (g: Word[]) => g.reduce((n, x) => n + 1 + [...x.w].reduce((m, c) => m + (/[A-ZÁÉÍÓÚÑ]/.test(c) ? 1.27 : 1), 0), -1) + 0.6;
const split = (ws: Word[]): Word[][] => {
  const best: { cost: number; cut: number }[] = [{ cost: 0, cut: 0 }];
  for (let i = 1; i <= ws.length; i++) {
    best[i] = { cost: Infinity, cut: 0 };
    for (let j = i - 1; j >= 0; j--) {
      const n = chars(ws.slice(j, i));
      if (n > MAX && i - j > 1) break;
      const cost = best[j].cost + (MAX - n) ** 2 + 30 + (i < ws.length && WEAK.has(clean(ws[i - 1].w)) ? 60 : 0);
      if (cost < best[i].cost) best[i] = { cost, cut: j };
    }
  }
  const out: Word[][] = [];
  for (let i = ws.length; i > 0; i = best[i].cut) out.unshift(ws.slice(best[i].cut, i));
  return out;
};
const phrases: Word[][] = [];
for (const w of WORDS) {
  const g = phrases[phrases.length - 1];
  if (!g || g[0].line !== w.line || /[.:!?]$/.test(g[g.length - 1].w)) phrases.push([w]);
  else g.push(w);
}
const groups = phrases.flatMap(split);

/** Subtítulos palabra por palabra, al ritmo de la voz. */
export const Captions: React.FC<{ t: number; y: number; hide?: string[] }> = ({ t, y, hide = [] }) => {
  const i = groups.findIndex((g, k) => t >= g[0].s - 0.05 && t < Math.min(groups[k + 1] ? groups[k + 1][0].s - 0.05 : Infinity, leaves(g)));
  if (i < 0 || hide.includes(groups[i][0].line)) return null;
  const g = groups[i];
  return (
    <div style={{ position: "absolute", left: 60, width: VIDEO.width - 120, top: y, transform: "translateY(-50%)", display: "flex", whiteSpace: "nowrap", justifyContent: "center", columnGap: 30, rowGap: 0, fontFamily: FONT.text, fontWeight: 800, fontSize: Math.min(108, 108 * (15.9 / width(g))), lineHeight: 1.12, letterSpacing: "-0.035em" }}>
      {g.map((w, k) => {
        const p = pop(t, w.s - 0.05);
        const hi = HI.has(clean(w.w)) && w.line !== "tienes"; // ahí el "un" no es un número
        return (
          <span
            key={k}
            style={{
              display: "inline-block",
              margin: hi ? "0 10px" : 0,
              color: hi ? COLORS.sunny : "#FFFFFF",
              opacity: Math.min(1, p * 2),
              transform: `translateY(${(1 - p) * 34}px) scale(${0.8 + 0.2 * p + (hi ? 0.05 * p : 0)})`,
              WebkitTextStroke: `20px ${COLORS.ink}`,
              paintOrder: "stroke fill",
              textShadow: "0 10px 26px rgba(8,24,20,0.45)",
            }}
          >
            {w.w.replace("...", "…")}
          </span>
        );
      })}
    </div>
  );
};
