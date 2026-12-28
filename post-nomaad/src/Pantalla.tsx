import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COPY as C } from "./copy";
import { FONT } from "./fonts";
import { LogoMark } from "./LogoMark";

/** Lo que se ve en el celular: el sello de NØMAAD recién puesto. Una sola idea, legible en miniatura. */
export const PANTALLA = { w: 780, h: 1644 } as const;

export const Pantalla: React.FC = () => (
  <AbsoluteFill style={{ background: "transparent" }}>
    <AbsoluteFill style={{ borderRadius: 104, overflow: "hidden", background: "linear-gradient(180deg, #14715C 0%, #0E5244 45%, #0A3D33 100%)", fontFamily: FONT.text, color: "#FFFFFF", textAlign: "center" }}>
      <div style={{ position: "absolute", left: 270, top: 34, width: 240, height: 66, borderRadius: 40, background: "#04120F" }} />
      <div style={{ position: "absolute", left: 80, top: 330, width: 620, height: 620, borderRadius: "50%", background: "#0A0806", boxShadow: "0 0 0 16px #F2C55C, 0 30px 90px rgba(0,0,0,0.45)" }}>
        <Img src={staticFile("nomaad-emblema.png")} style={{ position: "absolute", left: 20, top: 20, width: 580 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1040, fontSize: 178, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1 }}>{C.sello}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, color: "#9FF0CF" }}>
        <LogoMark height={52} color="#9FF0CF" />
        <span style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 82, lineHeight: 1 }}>Mi Tarjetica</span>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
