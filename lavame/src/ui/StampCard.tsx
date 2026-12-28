import React from "react";
import { BUSINESS, COLORS } from "../constants";
import { FONT } from "../fonts";
import { EASE, pop, rand, seg } from "../motion";
import { LogoMark } from "./LogoMark";

const Drop: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 2.6 C12 2.6 5 10.6 5 15 a7 7 0 0 0 14 0 C19 10.6 12 2.6 12 2.6 Z" fill={color} />
    <path d="M8.4 15.2 a3.6 3.6 0 0 0 2.9 3.4" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={1.7} strokeLinecap="round" />
  </svg>
);

/** Tarjeta de sellos del lavadero. Con `stampAt` el último sello cae con golpe, anillo y espuma. */
export const StampCard: React.FC<{ width: number; t: number; filled: number; stampAt?: number; pulse?: number }> = ({ width: w, t, filled, stampAt, pulse = 0 }) => {
  const total = BUSINESS.stampsTotal;
  const cols = 4;
  const pad = w * 0.05;
  const gap = w * 0.032;
  const cell = (w - pad * 2 - gap * (cols - 1)) / cols;
  const h = cell * 0.86;
  const done = stampAt !== undefined && t >= stampAt;
  const land = stampAt !== undefined ? pop(t, stampAt) : 0;
  const since = stampAt !== undefined ? t - stampAt : -1;
  const kick = since >= 0 && since < 0.45 ? Math.sin(since * 58) * 9 * Math.exp(-since * 9) : 0;
  return (
    <div style={{ width: w, borderRadius: w * 0.065, overflow: "hidden", background: COLORS.cream, boxShadow: "0 36px 80px rgba(8,30,25,0.42), 0 4px 0 rgba(255,255,255,0.6) inset", fontFamily: FONT.text, transform: `translateY(${kick}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: w * 0.03, padding: `${pad * 0.8}px ${pad}px`, background: COLORS.green, color: COLORS.cream }}>
        <LogoMark height={w * 0.062} color={COLORS.mint} />
        <div style={{ flex: 1, fontSize: w * 0.06, fontWeight: 800, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>{BUSINESS.name}</div>
        <div style={{ fontSize: w * 0.074, fontWeight: 800, color: done ? COLORS.sunny : COLORS.mint, letterSpacing: "-0.03em", transform: `scale(${done ? 1 + 0.5 * Math.max(0, 1 - since * 2.6) : 1})` }}>
          {filled + (done ? 1 : 0)}/{total}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap, padding: pad, position: "relative" }}>
        {Array.from({ length: total }).map((_, i) => {
          const isNew = i === filled && stampAt !== undefined;
          const on = i < filled || (isNew && done);
          const next = i === filled && !done;
          const pu = next ? 1 + (0.05 + 0.09 * pulse) * Math.sin(t * 9) : 1;
          return (
            <div key={i} style={{ width: cell, height: h, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: h * 0.32, boxSizing: "border-box", border: `${cell * 0.03}px dashed ${next ? "#E8604A" : "#C9BFAE"}`, background: next ? "rgba(232,96,74,0.10)" : "rgba(14,82,68,0.04)", transform: `scale(${pu})`, opacity: on ? 0 : 1 }} />
              {on ? (
                <div style={{ position: "absolute", inset: 0, borderRadius: h * 0.32, background: isNew ? `linear-gradient(160deg, #FFD873, ${COLORS.amber})` : `linear-gradient(160deg, #22CDB4, ${COLORS.car})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${isNew ? 2.8 - 1.8 * land : 1}) rotate(${isNew ? (1 - Math.min(1, land)) * -30 : (rand(i) - 0.5) * 9}deg)`, opacity: isNew ? Math.min(1, since * 15) : 1, boxShadow: "0 8px 16px rgba(10,60,50,0.22)" }}>
                  <Drop size={h * 0.66} color={isNew ? COLORS.green : "#FFFFFF"} />
                </div>
              ) : null}
              {isNew && since >= 0 && since < 1
                ? Array.from({ length: 20 }).map((__, k) => {
                    const a = (k / 20) * Math.PI * 2;
                    const d = (0.7 + rand(k + 20) * 1.3) * cell * seg(since, 0.02, 0.7, EASE.out);
                    const s = cell * (0.08 + rand(k + 40) * 0.13);
                    return <div key={k} style={{ position: "absolute", width: s, height: s, borderRadius: "50%", background: k % 3 === 0 ? COLORS.sunny : k % 3 === 1 ? "#FFFFFF" : COLORS.mint, boxShadow: "0 2px 6px rgba(10,60,50,0.25)", transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + since * since * 60}px)`, opacity: 1 - seg(since, 0.5, 1, EASE.soft) }} />;
                  })
                : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
