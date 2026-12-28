import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, type V3 } from "../constants";
import { FONT } from "../fonts";
import { andresAt, doorAt, fogAt, interiorAt, lampAt, type Cam } from "../story";
import { Stage } from "../three/Stage";
import { LogoMark } from "../ui/LogoMark";
import { StampCard } from "../ui/StampCard";
import { CARRUSEL as C } from "./copy";

/**
 * Carrusel "La silla vacía" (7 láminas de 1080×1350), contado como una película:
 * el mundo 3D del reel a pantalla completa, un titular grande por lámina y la fecha
 * u hora como subtítulo. Portada y cierre se funden con el verde de marca.
 */
export const SLIDE = { w: 1080, h: 1350 } as const;
const PAD = 84;
const G = COLORS.brandGreen;
const CREAM = "#F6F2EA";
const AMBER = "#FFBE6B";

const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split("\n").map((line, i) => (
      <div key={i} style={{ whiteSpace: "nowrap" }}>
        {line.split(/(\[[^\]]+\])/).map((p, k) => (p.startsWith("[") ? <span key={k} style={{ color: AMBER }}>{p.slice(1, -1)}</span> : <span key={k}>{p}</span>))}
      </div>
    ))}
  </>
);

/** Titular grande; `size` se elige por lámina para que llene el ancho. */
const Title: React.FC<{ text: string; size: number; stamp?: string; bottom?: number; top?: number }> = ({ text, size, stamp, bottom, top }) => (
  <div style={{ position: "absolute", left: PAD, right: PAD, top, bottom, color: CREAM, fontFamily: FONT.text }}>
    {stamp ? <div style={{ fontSize: 40, fontWeight: 600, color: AMBER, marginBottom: 20 }}>{stamp}</div> : null}
    <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.0, letterSpacing: "-0.04em", marginLeft: -size * 0.03 }}>
      <Rich text={text} />
    </div>
  </div>
);

/** Escena 3D a sangre + oscurecido donde va el texto + grano de película. */
const Full: React.FC<{ T: number; cam: Cam; shade?: "top" | "bottom" | "both" | "none"; blur?: number; light?: number; children: React.ReactNode }> = ({ T, cam, shade = "top", blur = 0, light = 1, children }) => (
  <AbsoluteFill style={{ background: COLORS.night, overflow: "hidden" }}>
    <AbsoluteFill style={{ filter: `contrast(1.06) saturate(1.08) brightness(${light})${blur ? ` blur(${blur}px) brightness(0.55)` : ""}`, transform: blur ? "scale(1.06)" : undefined }}>
      <Stage T={T} width={SLIDE.w} height={SLIDE.h} cam={cam} andres={andresAt(T)} lamp={lampAt(T)} interior={interiorAt(T)} door={doorAt(T)} fog={fogAt(T)} />
    </AbsoluteFill>
    {shade === "top" || shade === "both" ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,8,20,0.97) 0%, rgba(4,8,20,0.93) 20%, rgba(4,8,20,0.5) 32%, rgba(4,8,20,0) 46%)" }} /> : null}
    {shade === "bottom" || shade === "both" ? <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(4,8,20,0.9) 0%, rgba(4,8,20,0.62) 24%, rgba(4,8,20,0) 48%)" }} /> : null}
    {children}
    <Grain />
  </AbsoluteFill>
);
const Grain: React.FC = () => (
  <svg width={SLIDE.w} height={SLIDE.h} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
    <filter id="grano">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={4} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grano)" />
  </svg>
);

const follow = (T: number, pos: V3, target: V3, fov: number): Cam => {
  const a = andresAt(T).pos;
  return { pos: [a[0] + pos[0], pos[1], a[2] + pos[2]], target: [a[0] + target[0], target[1], a[2] + target[2]], fov };
};

const Wordmark: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.32 }}>
    <LogoMark height={size * 0.56} color={CREAM} />
    <div style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: size, color: CREAM }}>Mi Tarjetica</div>
  </div>
);

const Notif: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <div style={{ padding: "34px 36px", borderRadius: 48, display: "flex", gap: 28, alignItems: "center", background: "rgba(250,251,255,0.97)", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", fontFamily: FONT.text, color: "#10131F" }}>
    <div style={{ width: 124, height: 124, flexShrink: 0, borderRadius: 32, background: `linear-gradient(160deg, #1D8A6E, ${G})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <LogoMark height={46} color="#FFFFFF" />
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}</span>
        <span style={{ fontSize: 32, color: "#6B7084" }}>ahora</span>
      </div>
      <div style={{ fontSize: 44, fontWeight: 600, color: "#2A2F40", lineHeight: 1.2, marginTop: 6 }}>{body}</div>
    </div>
  </div>
);

/* 1 · Portada: la silla sola, fundida con el verde de marca */
const CHAIR: Cam = { pos: [0.1, 1.4, 0.0], target: [-1.32, 1.45, -3.2], fov: 48 };
export const Slide1: React.FC = () => (
  <Full T={3.0} cam={CHAIR} shade="none" light={1.55}>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${G} 0%, ${G} 20%, rgba(14,82,68,0.7) 36%, rgba(14,82,68,0) 56%), linear-gradient(20deg, rgba(4,8,20,0.85) 0%, rgba(4,8,20,0) 26%)` }} />
    <div style={{ position: "absolute", left: PAD, top: 76 }}>
      <Wordmark />
    </div>
    <Title text={C.s1.title} size={168} top={176} />
    <div style={{ position: "absolute", left: PAD, top: 712, fontFamily: FONT.text, fontSize: 52, fontWeight: 600, color: AMBER }}>{C.s1.note}</div>
  </Full>
);

/* 2 · Pasa de largo */
export const Slide2: React.FC = () => (
  <Full T={6.55} cam={follow(6.55, [1.2, 1.3, 4.5], [0.3, 1.98, -0.6], 50)} light={1.2}>
    <Title stamp={C.s2.stamp} text={C.s2.title} size={102} top={92} />
  </Full>
);

/* 3 · Le faltaba uno */
export const Slide3: React.FC = () => (
  <Full T={3.0} cam={CHAIR} blur={16}>
    <Title stamp={C.s3.stamp} text={C.s3.title} size={150} top={92} />
    <div style={{ position: "absolute", left: PAD, top: 600 }}>
      <StampCard width={SLIDE.w - PAD * 2} t={0.25} filled={9} />
    </div>
  </Full>
);

/* 4 · El aviso */
export const Slide4: React.FC = () => (
  <Full T={10.35} cam={follow(10.35, [1.5, 1.45, 2.9], [-0.22, 1.62, -0.2], 50)} light={1.2}>
    <Title stamp={C.s4.stamp} text={C.s4.title} size={128} top={92} />
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 84 }}>
      <Notif title={C.s4.notifTitle} body={C.s4.notifBody} />
    </div>
  </Full>
);

/* 5 · Se devuelve: la puerta abierta */
export const Slide5: React.FC = () => (
  <Full T={15.05} cam={{ pos: [4.3, 1.35, 5.0], target: [2.25, 1.78, 0], fov: 43 }} light={1.12}>
    <Title stamp={C.s5.stamp} text={C.s5.title} size={156} top={92} />
  </Full>
);

/* 6 · La silla llena */
export const Slide6: React.FC = () => (
  <Full T={18.7} cam={{ pos: [0.55, 1.45, 0.0], target: [-0.66, 1.5, -3.2], fov: 48 }}>
    <Title stamp={C.s6.stamp} text={C.s6.title} size={92} top={92} />
  </Full>
);

/* 7 · Cierre */
export const Slide7: React.FC = () => (
  <Full T={3.0} cam={{ pos: [0.25, 1.5, 0.0], target: [-0.7, 0.28, -3.2], fov: 66 }} shade="none" light={1.5}>
    <AbsoluteFill style={{ background: `linear-gradient(0deg, ${G} 0%, ${G} 42%, rgba(14,82,68,0.85) 52%, rgba(14,82,68,0) 66%)` }} />
    <div style={{ position: "absolute", left: PAD, top: 76 }}>
      <Wordmark />
    </div>
    <Title text={C.s7.title} size={142} top={640} />
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 948, fontFamily: FONT.text, fontSize: 44, fontWeight: 600, lineHeight: 1.28, color: CREAM }}>{C.s7.body}</div>
    <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 84, display: "flex", alignItems: "center", gap: 28, fontFamily: FONT.text }}>
      <div style={{ padding: "26px 38px", borderRadius: 22, background: CREAM, color: G, fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{C.s7.cta}</div>
      <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.25, color: CREAM }}>{C.s7.ctaNote}</div>
    </div>
  </Full>
);

export const SLIDES = [Slide1, Slide2, Slide3, Slide4, Slide5, Slide6, Slide7];
