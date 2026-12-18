import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COPY as C } from "./copy";
import { FONT } from "./fonts";
import { LogoMark } from "./LogoMark";
import { QR_MODULES, QR_VERIFIED } from "./qr";

/**
 * Hablador de mostrador A5 (148×210 mm a 300 ppp = 1748×2480 px) para NØMAAD.
 * Línea sobria y premium: negro profundo, filete dorado fino, el logo de neón como
 * único elemento que brilla, tipografía limpia, íconos de línea y un QR grande al centro.
 * Si `QR_VERIFIED` es false (src/qr.ts), sale una marca de BORRADOR sobre el QR.
 */
export const A5 = { w: 1748, h: 2480 } as const;
const BG = "#080808";
const GOLD = "#E9B949";
const GOLD_SOFT = "rgba(233,185,73,0.55)";
const WHITE = "#F5F1E8";
const MUTED = "rgba(245,241,232,0.62)";
const INK = "#000000";
const CX = A5.w / 2;

/** Texto con la parte entre [corchetes] en dorado. */
const Gold: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\[[^\]]+\])/).map((p, i) =>
      p.startsWith("[") ? (
        <span key={i} style={{ color: GOLD }}>
          {p.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{p}</span>
      ),
    )}
  </>
);

/** Filete dorado con rombo al centro. */
const Divider: React.FC<{ top: number; width?: number }> = ({ top, width = 520 }) => (
  <div style={{ position: "absolute", left: CX - width / 2, top, width, height: 20, display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ flex: 1, height: 2, background: `linear-gradient(90deg, transparent, ${GOLD})` }} />
    <div style={{ width: 14, height: 14, transform: "rotate(45deg)", border: `2px solid ${GOLD}` }} />
    <div style={{ flex: 1, height: 2, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
  </div>
);

const QR: React.FC<{ size: number }> = ({ size }) => {
  const n = QR_MODULES.length;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" style={{ display: "block" }}>
      {QR_MODULES.flatMap((row, y) => Array.from(row).map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={INK} /> : null)))}
    </svg>
  );
};

/** Íconos de línea (SVG). */
const ICON = {
  arrow: "M12 20 V5 M7 10 L12 5 L17 10",
  gift: "M4 11 h16 v9 H4 Z M3 7.5 h18 V11 H3 Z M12 7.5 V20 M12 7.5 C10.5 4 7 4 7.5 6.2 C8 7.5 12 7.5 12 7.5 Z M12 7.5 C13.5 4 17 4 16.5 6.2 C16 7.5 12 7.5 12 7.5 Z",
  scan: "M4 9 V4 h5 M15 4 h5 v5 M20 15 v5 h-5 M9 20 H4 v-5 M8 12 h8",
  phone: "M8 3 h8 a2 2 0 0 1 2 2 v14 a2 2 0 0 1 -2 2 H8 a2 2 0 0 1 -2 -2 V5 a2 2 0 0 1 2 -2 Z M10.5 18 h3",
  stamp: "M12 4 a5 5 0 0 1 3 9 v2 h4 v3 H5 v-3 h4 v-2 a5 5 0 0 1 3 -9 Z M5 21 h14",
};
const Icon: React.FC<{ d: string; size: number; color: string; width?: number }> = ({ d, size, color, width = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block" }}>
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Sello de la tira: ganado (dorado), pendiente (contorno) o premio. */
const Stamp: React.FC<{ kind: "on" | "off" | "prize"; size: number }> = ({ kind, size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: kind === "on" ? `linear-gradient(145deg, #F6D27A, ${GOLD} 55%, #B98A2A)` : "transparent",
      border: kind === "on" ? "none" : `3px solid ${kind === "prize" ? GOLD : "rgba(233,185,73,0.35)"}`,
    }}
  >
    {kind === "on" ? <Icon d={ICON.arrow} size={size * 0.44} color="#2A1C00" width={2.4} /> : kind === "prize" ? <Icon d={ICON.gift} size={size * 0.5} color={GOLD} width={1.6} /> : null}
  </div>
);

export const Hablador: React.FC = () => {
  const title = C.premio ? C.titleWithPrize(C.premio) : C.titleGeneric;
  const stamps = ["on", "on", "on", "off", "off", "prize"] as const;
  const STAMP = 112;
  const steps = [ICON.scan, ICON.phone, ICON.stamp];
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: FONT.text, color: WHITE, overflow: "hidden" }}>
      {/* luz muy suave detrás del logo y viñeta */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 820px 560px at 50% 17%, rgba(255,190,60,0.10), transparent 70%), radial-gradient(ellipse 120% 90% at 50% 50%, transparent 60%, rgba(0,0,0,0.7) 100%)" }} />
      {/* marco: filete doble fino */}
      <div style={{ position: "absolute", inset: 64, border: `2px solid ${GOLD_SOFT}`, borderRadius: 8 }} />
      <div style={{ position: "absolute", inset: 80, border: "1px solid rgba(233,185,73,0.22)", borderRadius: 4 }} />

      {/* logo (el único elemento que brilla) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
        <Img src={staticFile("nomaad-logo.png")} style={{ width: 760, mixBlendMode: "screen" }} />
      </div>

      <Divider top={706} />

      {/* titular */}
      <div style={{ position: "absolute", left: 140, right: 140, top: 768, textAlign: "center" }}>
        <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "0.42em", color: GOLD, marginRight: "-0.42em" }}>{C.kicker}</div>
        <div style={{ marginTop: 26, fontSize: 124, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.035em" }}>
          {title.map((l, i) => (
            <div key={i}>
              <Gold text={l} />
            </div>
          ))}
        </div>
      </div>

      {/* tira de sellos */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1142, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          {stamps.map((k, i) => (
            <Stamp key={i} kind={k} size={STAMP} />
          ))}
        </div>
        <div style={{ fontSize: 36, fontWeight: 400, color: MUTED, letterSpacing: "0.01em" }}>{C.stampsHint}</div>
      </div>

      {/* QR al centro */}
      <div style={{ position: "absolute", left: CX - 334, top: 1362, width: 668, padding: "44px 44px 32px", boxSizing: "border-box", borderRadius: 40, background: "#FFFFFF", boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 2px rgba(233,185,73,0.6), 0 0 0 14px rgba(233,185,73,0.08)" }}>
        <div style={{ position: "relative" }}>
          <QR size={580} />
          {QR_VERIFIED ? null : (
            <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ transform: "rotate(-24deg)", padding: "14px 26px", borderRadius: 14, background: "#D7261E", color: "#fff", fontSize: 40, fontWeight: 800, textAlign: "center", lineHeight: 1.1 }}>
                BORRADOR
                <br />
                <span style={{ fontSize: 28 }}>QR POR CONFIRMAR</span>
              </div>
            </div>
          )}
        </div>
        <div style={{ marginTop: 22, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 30, fontWeight: 600, color: "#1A1A1A" }}>
          <Icon d={ICON.scan} size={38} color="#1A1A1A" width={2} />
          {C.scan}
        </div>
      </div>

      {/* 3 pasos */}
      <div style={{ position: "absolute", left: 150, right: 150, top: 2122, display: "flex", justifyContent: "space-between" }}>
        {C.steps.map((s, i) => (
          <div key={i} style={{ width: 430, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 99, border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <Icon d={steps[i]} size={40} color={GOLD} />
              <div style={{ position: "absolute", top: -10, right: -10, width: 34, height: 34, borderRadius: 99, background: GOLD, color: "#1A1200", fontSize: 20, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
            </div>
            <div style={{ fontSize: 31, fontWeight: 600, lineHeight: 1.22, whiteSpace: "pre-line" }}>{s}</div>
          </div>
        ))}
      </div>

      {/* pie */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 2270, textAlign: "center", fontSize: 30, fontWeight: 600, letterSpacing: "0.2em", color: GOLD, marginRight: "-0.2em" }}>{C.free.toUpperCase()}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 112, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, color: MUTED }}>
        <span style={{ fontSize: 28, fontWeight: 400 }}>{C.poweredBy}</span>
        <LogoMark height={24} color={WHITE} />
        <span style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 36, color: WHITE }}>Mi Tarjetica</span>
        <span style={{ fontSize: 28, fontWeight: 400 }}>· {C.site}</span>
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
