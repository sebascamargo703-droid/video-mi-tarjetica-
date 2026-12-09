import React from "react";
import { AbsoluteFill } from "remotion";
import { BUSINESS, COLORS, type V3 } from "../constants";
import { FONT } from "../fonts";
import { andresAt, doorAt, fogAt, interiorAt, lampAt, type Cam } from "../story";
import { Stage } from "../three/Stage";
import { LogoMark } from "../ui/LogoMark";
import { StampCard } from "../ui/StampCard";
import { CARRUSEL as C } from "./copy";
import { QR_MODULES } from "./qr";

/**
 * Carrusel de Instagram "La silla vacía" (7 láminas de 1080×1350).
 * Cuenta la historia del reel en fotos fijas, con el mismo mundo 3D:
 * portada y cierre en verde de marca; láminas intermedias en blanco editorial
 * (letra negra, acento verde, puntos de avance y "Desliza →").
 */
export const SLIDE = { w: 1080, h: 1350 } as const;
const N = 7;
const PAD = 96;
const G = COLORS.brandGreen;
const MINT = COLORS.brandMint;
const INK = "#0B0D0C";
const CREAM = "#F6F2EA";
const SOFT = "#4E5D57";

/* ───────────── piezas ───────────── */
/** Texto con acentos: [palabra] → verde (o menta sobre verde). */
const Rich: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => (
  <>
    {text.split("\n").map((line, i) => (
      <div key={i}>
        {line.split(/(\[[^\]]+\])/).map((part, k) =>
          part.startsWith("[") ? (
            <span key={k} style={{ color: dark ? MINT : G }}>
              {part.slice(1, -1)}
            </span>
          ) : (
            <span key={k}>{part}</span>
          ),
        )}
      </div>
    ))}
  </>
);

const Wordmark: React.FC<{ color: string; size?: number }> = ({ color, size = 44 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.32 }}>
    <LogoMark height={size * 0.56} color={color} />
    <div style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: size, color, letterSpacing: "-0.01em" }}>Mi Tarjetica</div>
  </div>
);

const Frame: React.FC<{ i: number; dark?: boolean; children: React.ReactNode }> = ({ i, dark = false, children }) => (
  <AbsoluteFill style={{ background: dark ? `radial-gradient(ellipse 900px 1100px at 30% 18%, #1B7A5E 0%, ${G} 45%, #062A22 100%)` : "#FFFFFF", fontFamily: FONT.text, color: dark ? CREAM : INK }}>
    <div style={{ position: "absolute", left: PAD, top: 84 }}>
      <Wordmark color={dark ? CREAM : G} />
    </div>
    <div style={{ position: "absolute", right: PAD, top: 96, fontSize: 28, fontWeight: 700, color: dark ? "rgba(246,242,234,0.6)" : "#9AA5A0" }}>
      {i + 1}/{N}
    </div>
    {children}
    {/* puntos de avance */}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 74, display: "flex", justifyContent: "center", gap: 12 }}>
      {Array.from({ length: N }).map((_, k) => (
        <div key={k} style={{ width: k === i ? 40 : 12, height: 12, borderRadius: 99, background: k === i ? (dark ? MINT : G) : dark ? "rgba(246,242,234,0.35)" : "#CFD5D2" }} />
      ))}
    </div>
    {i < N - 1 ? <div style={{ position: "absolute", right: PAD, bottom: 60, fontSize: 30, fontWeight: 600, color: dark ? "rgba(246,242,234,0.75)" : "#8A9590" }}>Desliza →</div> : null}
  </AbsoluteFill>
);

const Chip: React.FC<{ text: string; dark?: boolean }> = ({ text, dark }) => (
  <div style={{ display: "inline-block", padding: "10px 22px", borderRadius: 99, background: dark ? "rgba(143,227,192,0.16)" : "#E7F3EE", color: dark ? MINT : G, fontSize: 26, fontWeight: 800, letterSpacing: "0.08em" }}>{text}</div>
);

/** Encabezado de lámina: etiqueta + titular + texto corto. */
const Head: React.FC<{ chip: string; title: string; body: string }> = ({ chip, title, body }) => (
  <div style={{ position: "absolute", left: PAD, right: PAD, top: 188 }}>
    <Chip text={chip} />
    <div style={{ marginTop: 22, fontSize: 74, fontWeight: 800, lineHeight: 1.03, letterSpacing: "-0.04em" }}>
      <Rich text={title} />
    </div>
    <div style={{ marginTop: 20, fontSize: 34, fontWeight: 500, lineHeight: 1.3, color: SOFT, maxWidth: 860 }}>{body}</div>
  </div>
);

/** Panel con el mundo 3D del reel en el segundo `T` y una cámara propia. */
const Scene: React.FC<{ T: number; cam: Cam; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ T, cam, w, h, style, children }) => (
  <div style={{ position: "absolute", width: w, height: h, borderRadius: 36, overflow: "hidden", boxShadow: "0 30px 70px rgba(5,10,24,0.35)", ...style }}>
    <Stage T={T} width={w} height={h} cam={cam} andres={andresAt(T)} lamp={lampAt(T)} interior={interiorAt(T)} door={doorAt(T)} fog={fogAt(T)} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 80% at 50% 45%, transparent 60%, rgba(2,4,10,0.45) 100%)" }} />
    {children}
  </div>
);

/** Cámara que sigue a Andrés en el segundo T. */
const follow = (T: number, pos: V3, target: V3, fov: number): Cam => {
  const a = andresAt(T).pos;
  return { pos: [a[0] + pos[0], pos[1], a[2] + pos[2]], target: [a[0] + target[0], target[1], a[2] + target[2]], fov };
};

/** Notificación de pantalla de bloqueo (clara). */
const Notif: React.FC<{ title: string; body: string; width: number }> = ({ title, body, width }) => {
  const k = width / 760;
  return (
    <div style={{ width, boxSizing: "border-box", padding: 24 * k, borderRadius: 36 * k, display: "flex", gap: 20 * k, alignItems: "center", background: "rgba(250,251,255,0.97)", boxShadow: "0 24px 60px rgba(5,10,24,0.35)", fontFamily: FONT.text, color: "#10131F" }}>
      <div style={{ width: 88 * k, height: 88 * k, flexShrink: 0, borderRadius: 22 * k, background: `linear-gradient(160deg, #1D8A6E, ${G})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LogoMark height={32 * k} color="#FFFFFF" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22 * k, fontWeight: 700, color: "#6B7084", letterSpacing: "0.05em" }}>
          <span>MI TARJETICA</span>
          <span style={{ letterSpacing: 0, fontWeight: 600 }}>ahora</span>
        </div>
        <div style={{ fontSize: 33 * k, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 4 * k }}>{title}</div>
        <div style={{ fontSize: 30 * k, fontWeight: 600, color: "#2A2F40", lineHeight: 1.22, marginTop: 2 * k }}>{body}</div>
      </div>
    </div>
  );
};

const QR: React.FC<{ size: number; color?: string }> = ({ size, color = INK }) => {
  const n = QR_MODULES.length;
  const q = 2; // zona de silencio
  return (
    <svg width={size} height={size} viewBox={`${-q} ${-q} ${n + q * 2} ${n + q * 2}`} shapeRendering="crispEdges" style={{ display: "block", background: "#fff" }}>
      {QR_MODULES.flatMap((row, y) => Array.from(row).map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} /> : null)))}
    </svg>
  );
};

/* ───────────── 1 · Portada ───────────── */
export const Slide1: React.FC = () => (
  <Frame i={0} dark>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 196, textAlign: "center" }}>
      <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.1em", color: MINT }}>{C.portada.kicker}</div>
      <div style={{ marginTop: 18, fontSize: 104, fontWeight: 800, lineHeight: 0.98, letterSpacing: "-0.045em", textShadow: "0 10px 40px rgba(0,0,0,0.35)" }}>
        <Rich text={C.portada.title} dark />
      </div>
    </div>
    <Scene T={3.0} w={888} h={640} cam={{ pos: [0.75, 1.4, -0.55], target: [-0.66, 0.98, -3.2], fov: 44 }} style={{ left: PAD, top: 488, boxShadow: "0 40px 100px rgba(0,0,0,0.5), 0 0 0 6px rgba(143,227,192,0.3)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1158, textAlign: "center", fontSize: 40, fontWeight: 700, color: CREAM }}>{C.portada.sub}</div>
  </Frame>
);

/* ───────────── 2 · Corte 1: escanea el QR ───────────── */
export const Slide2: React.FC = () => (
  <Frame i={1}>
    <Head {...C.corte1} />
    {/* calcomanía en el espejo */}
    <div style={{ position: "absolute", left: PAD + 10, top: 640, width: 390, padding: 28, boxSizing: "border-box", borderRadius: 34, background: "#FFFFFF", border: `3px solid ${G}`, boxShadow: "0 24px 60px rgba(14,82,68,0.18)", transform: "rotate(-4deg)", textAlign: "center" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 30, fontWeight: 800, color: G }}>
        <span style={{ fontSize: 36 }}>{BUSINESS.emoji}</span> {BUSINESS.name.replace("Barbería ", "")}
      </div>
      <div style={{ margin: "18px auto 0", width: 300 }}>
        <QR size={300} />
      </div>
      <div style={{ marginTop: 16, fontSize: 25, fontWeight: 700, lineHeight: 1.2, color: INK, whiteSpace: "pre-line" }}>{C.corte1.sticker}</div>
    </div>
    {/* flecha */}
    <svg width={120} height={80} viewBox="0 0 120 80" style={{ position: "absolute", left: 500, top: 820 }}>
      <path d="M6 54 C 40 8, 80 8, 108 38" fill="none" stroke={G} strokeWidth={7} strokeLinecap="round" />
      <path d="M92 22 L110 40 L86 50" fill="none" stroke={G} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ position: "absolute", right: PAD - 6, top: 700, transform: "rotate(2deg)" }}>
      <StampCard width={440} t={0} filled={1} />
    </div>
  </Frame>
);

/* ───────────── 3 · Cortes 2 al 9: el sello llega solo ───────────── */
export const Slide3: React.FC = () => (
  <Frame i={2}>
    <Head {...C.cortes} />
    <div style={{ position: "absolute", left: PAD, top: 580 }}>
      <Notif title={C.cortes.notifTitle} body={C.cortes.notifBody} width={888} />
    </div>
    <div style={{ position: "absolute", left: (SLIDE.w - 580) / 2, top: 778 }}>
      <StampCard width={580} t={0.12} filled={9} />
    </div>
  </Frame>
);

/* ───────────── 4 · 2 meses después: dejó de venir ───────────── */
const T4 = 6.2;
export const Slide4: React.FC = () => (
  <Frame i={3}>
    <Head {...C.olvido} />
    <Scene T={T4} w={888} h={590} cam={follow(T4, [1.35, 1.5, 3.4], [-0.35, 1.2, -0.6], 44)} style={{ left: PAD, top: 610 }}>
      <div style={{ position: "absolute", left: 28, top: 28, padding: "12px 22px", borderRadius: 99, background: "rgba(5,10,24,0.72)", color: CREAM, fontSize: 28, fontWeight: 700, border: "1.5px solid rgba(255,255,255,0.18)" }}>🗓️ {C.olvido.tag}</div>
    </Scene>
  </Frame>
);

/* ───────────── 5 · Pasó cerca: el aviso ───────────── */
const T5 = 10.25;
export const Slide5: React.FC = () => (
  <Frame i={4}>
    <Head {...C.aviso} />
    <Scene T={T5} w={888} h={590} cam={follow(T5, [1.45, 1.42, 3.0], [-0.05, 1.42, -0.3], 44)} style={{ left: PAD, top: 610 }}>
      <div style={{ position: "absolute", left: 28, right: 28, top: 28 }}>
        <Notif title={C.aviso.notifTitle} body={C.aviso.notifBody} width={832} />
      </div>
    </Scene>
  </Frame>
);

/* ───────────── 6 · Se devolvió: la silla se llenó ───────────── */
const T6 = 18.7;
export const Slide6: React.FC = () => (
  <Frame i={5}>
    <Head {...C.volvio} />
    <Scene T={T6} w={888} h={590} cam={{ pos: [0.75, 1.5, -0.5], target: [-0.32, 0.98, -3.2], fov: 46 }} style={{ left: PAD, top: 610 }} />
    <div style={{ position: "absolute", right: PAD - 36, top: 880, transform: "rotate(-2deg)" }}>
      <StampCard width={410} t={20} filled={9} stampAt={17.35} />
      <div style={{ position: "absolute", right: -8, top: -64, padding: "12px 26px", borderRadius: 99, background: `linear-gradient(180deg, #FFE08A, ${COLORS.gold})`, color: "#2B1A02", fontSize: 36, fontWeight: 800, letterSpacing: "-0.02em", boxShadow: "0 14px 36px rgba(0,0,0,0.35)", transform: "rotate(-4deg)" }}>{C.volvio.badge}</div>
    </div>
  </Frame>
);

/* ───────────── 7 · Cierre ───────────── */
export const Slide7: React.FC = () => (
  <Frame i={6} dark>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 200 }}>
      <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.0, letterSpacing: "-0.045em" }}>
        <Rich text={C.cta.title} dark />
      </div>
      <div style={{ marginTop: 56, display: "flex", flexDirection: "column", gap: 30 }}>
        {C.cta.bullets.map((b) => (
          <div key={b} style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 40, fontWeight: 700 }}>
            <div style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 99, background: MINT, color: G, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 900 }}>✓</div>
            {b}
          </div>
        ))}
      </div>
    </div>
    {/* bloque de acción */}
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 780, display: "flex", alignItems: "center", gap: 36, padding: 34, borderRadius: 40, background: "rgba(6,35,27,0.55)", border: "2px solid rgba(143,227,192,0.35)" }}>
      <div style={{ padding: 10, background: "#fff", borderRadius: 20 }}>
        <QR size={200} />
      </div>
      <div>
        <div style={{ fontSize: 34, fontWeight: 800, color: MINT, letterSpacing: "0.02em" }}>{C.cta.start}</div>
        <div style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 66, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{C.cta.url}</div>
        <div style={{ marginTop: 14, fontSize: 30, fontWeight: 600, color: "rgba(246,242,234,0.85)", lineHeight: 1.25 }}>{C.cta.comment} 💬</div>
      </div>
    </div>
  </Frame>
);

export const SLIDES = [Slide1, Slide2, Slide3, Slide4, Slide5, Slide6, Slide7];
