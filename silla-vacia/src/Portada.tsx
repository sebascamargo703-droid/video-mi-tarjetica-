import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "./constants";
import { FONT } from "./fonts";
import { andresAt, doorAt, fogAt, interiorAt, lampAt, type Cam } from "./story";
import { Stage } from "./three/Stage";
import { LogoMark } from "./ui/LogoMark";

/**
 * Portada del reel (1080×1920): la silla vacía a pantalla completa, fundida con el verde de
 * marca. Logo y titular caen dentro de la franja central que muestra la cuadrícula del perfil.
 * Render:  npx remotion still Portada out/portada.png
 */
const T = 3.0;
const CAM: Cam = { pos: [0.12, 1.42, -0.12], target: [-1.12, 1.69, -3.2], fov: 56 };
const G = COLORS.brandGreen;

export const Portada: React.FC = () => (
  <AbsoluteFill style={{ background: COLORS.night, overflow: "hidden", fontFamily: FONT.text, color: "#F6F2EA" }}>
    <AbsoluteFill style={{ filter: "brightness(1.55) contrast(1.06) saturate(1.08)" }}>
      <Stage T={T} cam={CAM} andres={andresAt(T)} lamp={lampAt(T)} interior={interiorAt(T)} door={doorAt(T)} fog={fogAt(T)} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${G} 0%, ${G} 26%, rgba(14,82,68,0.72) 42%, rgba(14,82,68,0) 60%)` }} />
    <div style={{ position: "absolute", left: 84, top: 326, display: "flex", alignItems: "center", gap: 16 }}>
      <LogoMark height={29} color="#F6F2EA" />
      <div style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 52, lineHeight: 1 }}>Mi Tarjetica</div>
    </div>
    <div style={{ position: "absolute", left: 78, top: 418, fontSize: 180, fontWeight: 800, lineHeight: 0.99, letterSpacing: "-0.042em", whiteSpace: "pre" }}>{"Esta silla\nera de\nAndrés."}</div>
    <div style={{ position: "absolute", left: 84, top: 986, fontSize: 56, fontWeight: 600, lineHeight: 1.2, color: COLORS.amber, whiteSpace: "pre" }}>{"Hace 2 meses\nque no viene."}</div>
  </AbsoluteFill>
);
