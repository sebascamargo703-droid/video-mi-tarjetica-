import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COPY as C } from "./copy";
import { FONT } from "./fonts";
import { LogoMark } from "./LogoMark";
import { QR_MODULES, QR_VERIFIED } from "./qr";

/**
 * Hablador de mostrador A5 (148×210 mm a 300 ppp = 1748×2480 px) para NØMAAD.
 * Estilo de la marca: fondo negro y neón dorado (como su logo), titular en letra
 * de contorno con brillo, tira de sellos, QR grande y 3 pasos para registrarse.
 * Mientras el QR no esté verificado (src/qr.ts), sale una marca de BORRADOR encima del QR.
 */
export const A5 = { w: 1748, h: 2480 } as const;
const NEON = "#FFF3B0"; // núcleo del neón
const GLOW = "#FFC531"; // halo dorado
const GOLD = "#F2B632";
const INK = "#000000";
const CREAM = "#F6F2EA";
const SIDE = 130;

const glow = (s = 1) => `0 0 ${8 * s}px ${GLOW}, 0 0 ${22 * s}px ${GLOW}, 0 0 ${48 * s}px rgba(255,170,30,0.65)`;

/** Texto de neón encendido: núcleo claro con halo dorado (como el letrero NØMAAD). */
const NeonText: React.FC<{ children: React.ReactNode; size: number; stroke?: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <div style={{ fontFamily: FONT.text, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: "0.02em", color: NEON, textShadow: glow(1.1), ...style }}>{children}</div>
);

const QR: React.FC<{ size: number }> = ({ size }) => {
  const n = QR_MODULES.length;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" style={{ display: "block" }}>
      {QR_MODULES.flatMap((row, y) => Array.from(row).map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={INK} /> : null)))}
    </svg>
  );
};

/** Sello de la tira: lleno (brilla), vacío (contorno) o premio. */
const Stamp: React.FC<{ kind: "on" | "off" | "prize"; size: number }> = ({ kind, size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      boxSizing: "border-box",
      border: kind === "on" ? "none" : `${kind === "prize" ? 6 : 5}px ${kind === "prize" ? "solid" : "dashed"} ${kind === "prize" ? NEON : "rgba(255,243,176,0.55)"}`,
      background: kind === "on" ? `radial-gradient(circle at 35% 30%, #FFFBE0, ${NEON} 35%, ${GOLD} 100%)` : "transparent",
      boxShadow: kind === "on" ? `0 0 30px ${GLOW}, 0 0 70px rgba(255,170,30,0.5)` : kind === "prize" ? glow(0.8) : "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size * 0.5,
    }}
  >
    {kind === "on" ? (
      // flecha del logo, simplificada
      <svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24">
        <path d="M12 21 V5 M7 9.5 L12 4 L17 9.5" fill="none" stroke="#3A2600" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : kind === "prize" ? (
      "🎁"
    ) : null}
  </div>
);

export const Hablador: React.FC = () => {
  const title = C.premio ? C.titleWithPrize(C.premio) : C.titleGeneric;
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: FONT.text, color: CREAM, overflow: "hidden" }}>
      {/* halo cálido detrás del logo y del titular */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 900px 700px at 50% 22%, rgba(255,184,40,0.16), transparent 70%), radial-gradient(ellipse 1100px 600px at 50% 62%, rgba(255,184,40,0.07), transparent 70%)" }} />
      {/* marco de neón */}
      <div style={{ position: "absolute", left: 56, top: 56, right: 56, bottom: 56, borderRadius: 70, border: `5px solid ${NEON}`, boxShadow: `${glow(0.9)}, inset 0 0 26px rgba(255,197,49,0.45)` }} />

      {/* logo NØMAAD */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("nomaad-logo.png")} style={{ width: 1060, mixBlendMode: "screen" }} />
      </div>

      {/* titular */}
      <div style={{ position: "absolute", left: SIDE, right: SIDE, top: 935, textAlign: "center" }}>
        <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "0.32em", color: GOLD, textShadow: "0 0 18px rgba(255,197,49,0.6)" }}>{C.kicker}</div>
        <NeonText size={title[1].length > 15 ? 132 : 150} style={{ marginTop: 30 }}>
          {title[0]}
          <br />
          {title[1]}
        </NeonText>
      </div>

      {/* tira de sellos */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1405, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          {(["on", "on", "on", "off", "off", "prize"] as const).map((k, i) => (
            <Stamp key={i} kind={k} size={150} />
          ))}
        </div>
        <div style={{ fontSize: 44, fontWeight: 600, color: "rgba(246,242,234,0.85)", letterSpacing: "0.02em" }}>{C.stampsHint}</div>
      </div>

      {/* bloque QR + pasos */}
      <div style={{ position: "absolute", left: SIDE, right: SIDE, top: 1700, height: 600, borderRadius: 54, background: "rgba(20,16,6,0.92)", border: `4px solid ${GOLD}`, boxShadow: "0 0 40px rgba(255,197,49,0.25)", display: "flex", alignItems: "center", gap: 54, padding: "0 54px", boxSizing: "border-box" }}>
        <div style={{ position: "relative", width: 500, height: 500, flexShrink: 0, background: "#FFFFFF", borderRadius: 34, padding: 34, boxSizing: "border-box" }}>
          <QR size={432} />
          {QR_VERIFIED ? null : (
            <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "rgba(255,255,255,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ transform: "rotate(-24deg)", padding: "14px 26px", borderRadius: 14, background: "#D7261E", color: "#fff", fontSize: 40, fontWeight: 800, textAlign: "center", lineHeight: 1.1, letterSpacing: "0.04em" }}>
                BORRADOR
                <br />
                <span style={{ fontSize: 28 }}>QR POR CONFIRMAR</span>
              </div>
            </div>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <NeonText size={84} stroke={4}>
            {C.scan}
          </NeonText>
          <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 26 }}>
            {C.steps.map((s, i) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 40, fontWeight: 600, lineHeight: 1.2 }}>
                <div style={{ width: 62, height: 62, flexShrink: 0, borderRadius: 99, background: GOLD, color: "#1A1200", fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 16px rgba(255,197,49,0.6)" }}>{i + 1}</div>
                {s}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 28, fontSize: 32, fontWeight: 600, color: "rgba(246,242,234,0.7)" }}>{C.free}</div>
        </div>
      </div>

      {/* pie: Mi Tarjetica */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 108, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, color: "rgba(246,242,234,0.78)" }}>
        <span style={{ fontSize: 34, fontWeight: 600 }}>{C.poweredBy}</span>
        <LogoMark height={30} color={CREAM} />
        <span style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 44, color: CREAM }}>Mi Tarjetica</span>
        <span style={{ fontSize: 34, fontWeight: 600 }}>· {C.site}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Hoja A4 horizontal (297×210 mm) con 2 habladores A5 y línea de corte al centro. */
export const A4x2 = { w: 3508, h: 2480 } as const;
export const DosPorHoja: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFFFFF" }}>
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: k * (A4x2.w / 2) + (A4x2.w / 2 - A5.w) / 2, top: 0, width: A5.w, height: A5.h, overflow: "hidden" }}>
        <Hablador />
      </div>
    ))}
    <div style={{ position: "absolute", left: A4x2.w / 2 - 1, top: 0, bottom: 0, borderLeft: "3px dashed #9AA0A6" }} />
  </AbsoluteFill>
);
