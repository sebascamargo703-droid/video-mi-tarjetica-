import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COPY as C } from "./copy";
import { FONT } from "./fonts";
import { LogoMark } from "./LogoMark";
import { QR_MODULES } from "./qr";

/**
 * Hablador de mostrador A5 (148×210 mm a 300 ppp = 1748×2480 px) para NØMAAD.
 * Tres cosas y nada más: quién (logo de neón), qué gano (titular) y qué hago (QR).
 * Texto mínimo 48 px = 11,5 pt impresos, para que se lea desde el otro lado del mostrador.
 */
export const A5 = { w: 1748, h: 2480 } as const;
const GOLD = "#F2C55C";
const WHITE = "#F7F3EA";
const SOFT = "#C9C2B2";
const QR_SIZE = 792; // 24 px por módulo: cae exacto en la grilla de impresión

const QR: React.FC = () => {
  const n = QR_MODULES.length;
  return (
    <svg width={QR_SIZE} height={QR_SIZE} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" style={{ display: "block" }}>
      {QR_MODULES.flatMap((row, y) => Array.from(row).map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#000" /> : null)))}
    </svg>
  );
};

export const Hablador: React.FC = () => (
  <AbsoluteFill style={{ background: "#070707", fontFamily: FONT.text, color: WHITE, textAlign: "center", overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 900px 620px at 50% 12%, rgba(255,190,60,0.13), transparent 72%)" }} />
    <Img src={staticFile("nomaad-logo.png")} style={{ position: "absolute", left: (A5.w - 640) / 2, top: 96, width: 640, mixBlendMode: "screen" }} />

    <div style={{ position: "absolute", left: 0, right: 0, top: 590, fontSize: 172, fontWeight: 800, lineHeight: 1, letterSpacing: "-0.042em" }}>
      <div>{C.title[0]}</div>
      <div>
        {C.title[1]} <span style={{ color: GOLD }}>{C.premio}</span>
      </div>
    </div>

    {/* QR con zona blanca de 4 módulos por lado, como pide la norma */}
    <div style={{ position: "absolute", left: (A5.w - QR_SIZE - 192) / 2, top: 1002, padding: 96, borderRadius: 36, background: "#FFFFFF" }}>
      <QR />
    </div>

    <div style={{ position: "absolute", left: 0, right: 0, top: 2036, fontSize: 82, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{C.scan}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 2140, fontSize: 50, fontWeight: 400, lineHeight: 1.34, color: SOFT, whiteSpace: "pre-line" }}>{C.how}</div>

    <div style={{ position: "absolute", left: 0, right: 0, bottom: 88, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
      <LogoMark height={28} color={WHITE} />
      <span style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 48, lineHeight: 1 }}>Mi Tarjetica</span>
    </div>
  </AbsoluteFill>
);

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
