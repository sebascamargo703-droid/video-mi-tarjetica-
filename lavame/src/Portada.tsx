import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "./constants";
import { FONT } from "./fonts";
import { Car } from "./three/Car";
import { Stage } from "./three/Stage";
import { City, Sky } from "./three/Street";
import { LogoMark } from "./ui/LogoMark";

/** Portada: la camioneta empolvada y resignada. Lo importante cabe en el recorte 4:5 del perfil. */
export const Portada: React.FC = () => (
  <AbsoluteFill style={{ background: COLORS.green, overflow: "hidden" }}>
    <Stage cam={{ pos: [6.35, 1.6, 2.75], target: [1.0, 1.72, 1.56], fov: 46, roll: 0.045 }} focus={[1, 0, 1.5]} exposure={1.14}>
      <Sky />
      <City />
      <Car s={{ pos: [0, 0, 1.5], yaw: Math.PI / 2, dirt: 1, frontText: "LÁVAME", text: "LÁVAME", face: { lid: 0.48, tilt: -0.05, gaze: [-0.3, 0.02], open: 0, smile: -0.5 } }} />
    </Stage>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${COLORS.green} 0%, ${COLORS.green} 33%, rgba(14,82,68,0.86) 42%, rgba(14,82,68,0) 56%)` }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(8,36,30,0.75) 0%, transparent 24%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 318, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <LogoMark height={56} color={COLORS.mint} />
      <span style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 70, lineHeight: 1, color: COLORS.cream, letterSpacing: "-0.02em" }}>Mi Tarjetica</span>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 430, textAlign: "center", fontFamily: FONT.text, fontWeight: 800, color: COLORS.cream, letterSpacing: "-0.05em", lineHeight: 0.96, whiteSpace: "nowrap" }}>
      <div style={{ fontSize: 142 }}>“Volvemos en</div>
      <div style={{ fontSize: 236, color: COLORS.sunny, letterSpacing: "-0.055em" }}>15 días”</div>
    </div>
  </AbsoluteFill>
);
