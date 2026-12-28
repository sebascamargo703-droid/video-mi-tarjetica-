import React from "react";
import { BUSINESS, COLORS } from "../constants";
import { FONT } from "../fonts";
import { pop, seg } from "../motion";
import { LogoMark } from "./LogoMark";
import { StampCard } from "./StampCard";

/** Celular con la pantalla bloqueada: el aviso se sale del marco para leerse de una. */
export const Phone: React.FC<{ t: number; at: number; un: number }> = ({ t, at, un }) => {
  const n = pop(t, at);
  const s = t - at;
  const buzz = s >= 0 && s < 0.9 ? Math.exp(-s * 4.6) : 0;
  const card = pop(t, at + 0.42, false);
  const W = 700;
  const H = 1010;
  return (
    <div style={{ position: "relative", width: W, height: H, transform: `translateX(${Math.sin(s * 82) * 13 * buzz}px) rotate(${Math.sin(s * 82 + 1) * 1.1 * buzz}deg)` }}>
      {[-1, 1].map((d) =>
        [0, 1, 2].map((k) => <div key={`${d}${k}`} style={{ position: "absolute", top: 60 + k * 26, height: 250 - k * 52, width: 12, borderRadius: 8, background: COLORS.sunny, left: d < 0 ? -44 - k * 30 : undefined, right: d > 0 ? -44 - k * 30 : undefined, opacity: buzz * (0.95 - k * 0.25) }} />),
      )}
      <div style={{ position: "absolute", inset: 0, borderRadius: 96, background: "linear-gradient(145deg,#3A414C,#0D1013)", boxShadow: "0 50px 110px rgba(20,8,30,0.55), inset 0 0 0 3px rgba(255,255,255,0.16)" }} />
      <div style={{ position: "absolute", inset: 15, borderRadius: 82, overflow: "hidden", background: `linear-gradient(170deg, ${COLORS.green} 0%, #0A3A31 45%, #17806A 100%)`, fontFamily: FONT.text, color: "#fff", textAlign: "center" }}>
        <div style={{ position: "absolute", left: "50%", top: 24, width: 160, height: 42, marginLeft: -80, borderRadius: 24, background: "#000" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 92, fontSize: 42, fontWeight: 600, opacity: 0.85 }}>{BUSINESS.date}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 128, fontSize: 178, fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 1.1 }}>{BUSINESS.clock}</div>
      </div>
      <div style={{ position: "absolute", left: 38, top: 612, transform: `translateY(${(1 - card) * 120}px)`, opacity: Math.min(1, card * 1.5) }}>
        <StampCard width={W - 76} t={t} filled={BUSINESS.stampsTotal - 1} pulse={seg(t, un - 0.1, un + 0.1)} />
      </div>
      <div style={{ position: "absolute", left: -128, right: -128, top: 356, padding: "32px 34px", borderRadius: 56, fontFamily: FONT.text, background: "#FDFEFD", boxShadow: `0 40px 90px rgba(10,20,30,0.5), 0 0 ${90 * buzz}px rgba(255,214,94,0.9)`, display: "flex", gap: 28, alignItems: "center", transform: `translateY(${(1 - n) * -190}px) scale(${0.6 + 0.4 * n})`, opacity: Math.min(1, n * 1.8) }}>
        <div style={{ width: 138, height: 138, flexShrink: 0, borderRadius: 36, background: `linear-gradient(160deg,#1D8A6E,${COLORS.green})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LogoMark height={56} color={COLORS.cream} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 600, color: "#6D7A76", letterSpacing: "0.03em" }}>
            <span>{BUSINESS.notifApp}</span>
            <span style={{ letterSpacing: 0 }}>ahora</span>
          </div>
          <div style={{ fontSize: 50, fontWeight: 800, color: COLORS.ink, letterSpacing: "-0.03em", whiteSpace: "nowrap", marginTop: 2 }}>{BUSINESS.notifTitle}</div>
          <div style={{ fontSize: 44, fontWeight: 600, color: "#25413A", letterSpacing: "-0.025em", whiteSpace: "nowrap", marginTop: 4 }}>{BUSINESS.notifBody}</div>
        </div>
      </div>
    </div>
  );
};
