import React from "react";
import { COLORS, SAFE } from "../constants";
import { FONT } from "../fonts";
import { EASE, seg } from "../motion";

/**
 * Titular grande, alineado a la izquierda. Cada renglón sube desde una máscara.
 * [corchetes] = ámbar, "\\n" = salto de línea. Si `text` está vacío no dibuja nada.
 */
export const Headline: React.FC<{ text: string; size: number; t: number; from: number; to: number; top?: number }> = ({ text, size, t, from, to, top = SAFE.top + 64 }) => {
  if (!text || t < from || t > to) return null;
  const out = seg(t, to - 0.35, to, EASE.in);
  return (
    <div style={{ position: "absolute", left: SAFE.side - size * 0.03, top, fontFamily: FONT.text, fontWeight: 800, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.042em", color: COLORS.white, textShadow: "0 4px 40px rgba(3,6,16,0.75)", opacity: 1 - out, transform: `translateY(${out * -30}px)` }}>
      {text.split("\n").map((line, i) => {
        const k = seg(t, from + i * 0.12, from + i * 0.12 + 0.6, EASE.out);
        return (
          <div key={i} style={{ overflow: "hidden", whiteSpace: "nowrap", padding: `0 ${size * 0.1}px ${size * 0.16}px 0`, marginBottom: -size * 0.16 }}>
            <div style={{ transform: `translateY(${(1 - k) * 105}%)` }}>
              {line.split(/(\[[^\]]+\])/).map((p, n) => (p.startsWith("[") ? <span key={n} style={{ color: COLORS.amber }}>{p.slice(1, -1)}</span> : <span key={n}>{p}</span>))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
