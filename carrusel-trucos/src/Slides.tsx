import React from "react";
import { AbsoluteFill } from "remotion";
import { COPY as C } from "./copy";
import { FONT } from "./fonts";
import { LogoMark } from "./LogoMark";
import { QR_MODULES } from "./qr";

/**
 * Carrusel "5 trucos para que tus clientes sí llenen la tarjeta de sellos"
 * (7 láminas de 1080×1350). Sistema editorial de Mi Tarjetica: portada y cierre
 * en verde de marca; láminas intermedias en blanco con letra negra, acento verde,
 * número grande del truco, puntos de avance y "Desliza →".
 */
export const SLIDE = { w: 1080, h: 1350 } as const;
const N = 7;
const PAD = 96;
const G = "#0E5244";
const GM = "#16705D";
const MINT = "#8FE3C0";
const INK = "#0B0D0C";
const CREAM = "#F6F2EA";
const SOFT = "#4E5D57";
const GOLD = "#FFC24B";

/* ───────────── piezas ───────────── */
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
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 74, display: "flex", justifyContent: "center", gap: 12 }}>
      {Array.from({ length: N }).map((_, k) => (
        <div key={k} style={{ width: k === i ? 40 : 12, height: 12, borderRadius: 99, background: k === i ? (dark ? MINT : G) : dark ? "rgba(246,242,234,0.35)" : "#CFD5D2" }} />
      ))}
    </div>
    {i < N - 1 ? <div style={{ position: "absolute", right: PAD, bottom: 60, fontSize: 30, fontWeight: 600, color: dark ? "rgba(246,242,234,0.75)" : "#8A9590" }}>Desliza →</div> : null}
  </AbsoluteFill>
);

/** Encabezado de truco: número grande + titular + texto corto. */
const Head: React.FC<{ n: string; title: string; body: string }> = ({ n, title, body }) => (
  <div style={{ position: "absolute", left: PAD, right: PAD, top: 180 }}>
    <div style={{ display: "flex", alignItems: "flex-start", gap: 30 }}>
      <div style={{ width: 118, height: 118, flexShrink: 0, borderRadius: 34, background: G, color: MINT, fontSize: 80, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: "-0.04em" }}>{n}</div>
      <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.03, letterSpacing: "-0.04em", marginTop: -4 }}>
        <Rich text={title} />
      </div>
    </div>
    <div style={{ marginTop: 28, fontSize: 34, fontWeight: 500, lineHeight: 1.3, color: SOFT }}>{body}</div>
  </div>
);

const Source: React.FC<{ text: string; top: number }> = ({ text, top }) => <div style={{ position: "absolute", left: PAD, right: PAD, top, fontSize: 22, fontWeight: 600, color: "#8A9590", textAlign: "center" }}>{text}</div>;

/** Ícono del sello (SVG). */
const Icon: React.FC<{ kind: "cup" | "drop"; size: number; color: string }> = ({ kind, size, color }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block" }}>
      {kind === "cup" ? <path d="M5 9 H16 V14 a5 5 0 0 1 -5 5 H10 a5 5 0 0 1 -5 -5 Z M16 10.5 h1.5 a2.5 2.5 0 0 1 0 5 H16 M8 3 v2.5 M12 3 v2.5" {...p} /> : <path d="M12 3 C12 3 5.5 10.5 5.5 14.8 a6.5 6.5 0 0 0 13 0 C18.5 10.5 12 3 12 3 Z" {...p} />}
    </svg>
  );
};

/**
 * Tarjeta de sellos genérica. `gift` sellos regalados (dorados con 🎁),
 * luego `filled` sellos ganados (menta) y el resto vacíos.
 */
const Card: React.FC<{ width: number; total: number; cols: number; filled?: number; gift?: number; icon?: "cup" | "drop"; name: string; emoji: string; dim?: boolean }> = ({ width, total, cols, filled = 0, gift = 0, icon = "cup", name, emoji, dim }) => {
  const pad = width * 0.06;
  const gap = width * (cols > 6 ? 0.018 : 0.035);
  const cell = (width - pad * 2 - gap * (cols - 1)) / cols;
  const head = Math.min(44, Math.max(26, width * 0.06));
  return (
    <div style={{ width, boxSizing: "border-box", padding: pad, borderRadius: width * 0.06, background: `linear-gradient(150deg, #1B7A5E 0%, ${G} 55%, #083A30 100%)`, boxShadow: "0 24px 60px rgba(14,82,68,0.28)", color: CREAM, opacity: dim ? 0.92 : 1 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: head * 0.35, fontSize: head, fontWeight: 800, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
          <span style={{ fontSize: head * 1.05 }}>{emoji}</span>
          {name}
        </div>
        <div style={{ fontSize: head * 0.95, fontWeight: 800, color: MINT }}>
          {gift + filled}/{total}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap, marginTop: pad * 0.8 }}>
        {Array.from({ length: total }).map((_, k) => {
          const isGift = k < gift;
          const isFilled = !isGift && k < gift + filled;
          return (
            <div key={k} style={{ width: cell, height: cell, borderRadius: "50%", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", background: isGift ? `radial-gradient(circle at 35% 30%, #FFE08A, ${GOLD} 55%, #E8962B)` : isFilled ? MINT : "transparent", border: isGift || isFilled ? "none" : `${Math.max(2, cell * 0.04)}px dashed rgba(246,242,234,0.45)`, fontSize: cell * 0.5 }}>
              {isGift ? "🎁" : isFilled ? <Icon kind={icon} size={cell * 0.56} color={G} /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Notif: React.FC<{ title: string; body: string; width: number }> = ({ title, body, width }) => {
  const k = width / 760;
  return (
    <div style={{ width, boxSizing: "border-box", padding: 24 * k, borderRadius: 36 * k, display: "flex", gap: 20 * k, alignItems: "center", background: "rgba(250,251,255,0.97)", boxShadow: "0 24px 60px rgba(5,10,24,0.35)", color: "#10131F" }}>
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

const QR: React.FC<{ size: number }> = ({ size }) => {
  const n = QR_MODULES.length;
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" style={{ display: "block", background: "#fff" }}>
      {QR_MODULES.flatMap((row, y) => Array.from(row).map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={INK} /> : null)))}
    </svg>
  );
};

/* ───────────── 1 · Portada ───────────── */
export const Slide1: React.FC = () => (
  <Frame i={0} dark>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 200 }}>
      <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.1em", color: MINT }}>{C.portada.kicker}</div>
      <div style={{ marginTop: 22, fontSize: 92, fontWeight: 800, lineHeight: 1.0, letterSpacing: "-0.045em" }}>
        <Rich text={C.portada.title} dark />
      </div>
    </div>
    {/* tarjeta a medio llenar, ladeada */}
    <div style={{ position: "absolute", left: 210, top: 640, transform: "rotate(-5deg)" }}>
      <div style={{ background: "#FFFFFF", borderRadius: 52, padding: 8, boxShadow: "0 40px 100px rgba(0,0,0,0.45)" }}>
        <Card width={660} total={10} cols={5} filled={3} name="Café Origen" emoji="☕" />
      </div>
      <div style={{ position: "absolute", right: -40, top: -46, width: 120, height: 120, borderRadius: 99, background: GOLD, color: "#2B1A02", fontSize: 70, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 40px rgba(0,0,0,0.35)", transform: "rotate(10deg)" }}>?</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontSize: 38, fontWeight: 700 }}>{C.portada.sub}</div>
  </Frame>
);

/* ───────────── 2 · Truco 1: regala los primeros sellos ───────────── */
const Compare: React.FC<{ left: number; label: string; pct: string; win?: boolean; children: React.ReactNode }> = ({ left, label, pct, win, children }) => (
  <div style={{ position: "absolute", left, top: 560, width: 420, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ height: 270, display: "flex", alignItems: "center" }}>{children}</div>
    <div style={{ marginTop: 22, fontSize: 28, fontWeight: 700, lineHeight: 1.2, textAlign: "center", color: SOFT, whiteSpace: "pre-line", minHeight: 68 }}>{label}</div>
    <div style={{ marginTop: 4, fontSize: 124, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, color: win ? G : "#A2ADA8" }}>{pct}</div>
    <div style={{ fontSize: 28, fontWeight: 700, color: win ? G : "#A2ADA8" }}>{C.t1.result}</div>
  </div>
);
export const Slide2: React.FC = () => (
  <Frame i={1}>
    <Head {...C.t1} />
    <Compare left={PAD} label={C.t1.a.label} pct={C.t1.a.pct}>
      <Card width={380} total={8} cols={4} icon="drop" name="Lavadero" emoji="🚗" />
    </Compare>
    <div style={{ position: "absolute", left: 539, top: 580, width: 3, height: 560, borderLeft: "3px dashed #D7DDDA" }} />
    <Compare left={564} label={C.t1.b.label} pct={C.t1.b.pct} win>
      <Card width={420} total={10} cols={5} gift={2} icon="drop" name="Lavadero" emoji="🚗" />
    </Compare>
    <Source text={C.t1.source} top={1180} />
  </Frame>
);

/* ───────────── 3 · Truco 2: que el premio se vea cerca ───────────── */
const Tag: React.FC<{ text: string; good?: boolean }> = ({ text, good }) => (
  <div style={{ display: "inline-block", padding: "10px 22px", borderRadius: 99, fontSize: 30, fontWeight: 800, background: good ? "#E7F3EE" : "#F6E7E5", color: good ? G : "#A2433A" }}>{text}</div>
);
export const Slide3: React.FC = () => (
  <Frame i={2}>
    <Head {...C.t2} />
    <div style={{ position: "absolute", left: PAD, top: 548, opacity: 0.9 }}>
      <Tag text={C.t2.far} />
      <div style={{ marginTop: 14 }}>
        <Card width={888} total={20} cols={10} filled={1} name="Café Origen" emoji="☕" dim />
      </div>
    </div>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 990, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Tag text={C.t2.near} good />
        <div style={{ fontSize: 30, fontWeight: 600, color: SOFT, lineHeight: 1.3 }}>
          8 sellos: el premio
          <br />
          se ve desde el primero.
        </div>
      </div>
      <Card width={350} total={8} cols={4} filled={1} name="Café Origen" emoji="☕" />
    </div>
  </Frame>
);

/* ───────────── 4 · Truco 3: premia con algo que quieran ───────────── */
export const Slide4: React.FC = () => (
  <Frame i={3}>
    <Head {...C.t3} />
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 600, display: "flex", flexDirection: "column", gap: 18 }}>
      {C.t3.ideas.map(([emoji, niche, reward]) => (
        <div key={niche} style={{ display: "flex", alignItems: "center", gap: 26, padding: "18px 26px", borderRadius: 28, background: "#F3F7F5", border: "2px solid #E3ECE8" }}>
          <div style={{ width: 72, height: 72, flexShrink: 0, borderRadius: 22, background: G, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>{emoji}</div>
          <div style={{ width: 230, fontSize: 32, fontWeight: 800, color: G }}>{niche}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: INK }}>🎁 {reward}</div>
        </div>
      ))}
    </div>
  </Frame>
);

/* ───────────── 5 · Truco 4: muéstrales cuánto les falta ───────────── */
export const Slide5: React.FC = () => (
  <Frame i={4}>
    <Head {...C.t4} />
    <div style={{ position: "absolute", left: (SLIDE.w - 720) / 2, top: 640 }}>
      <Card width={720} total={10} cols={5} filled={8} name="Café Origen" emoji="☕" />
      {/* barra de progreso */}
      <div style={{ marginTop: 34, height: 26, borderRadius: 99, background: "#E3ECE8", overflow: "hidden" }}>
        <div style={{ width: "80%", height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${GM}, ${MINT})` }} />
      </div>
      <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700, color: SOFT }}>
        <span>8 de 10</span>
        <span>☕ Café gratis</span>
      </div>
      <div style={{ position: "absolute", right: -40, top: -46, padding: "16px 30px", borderRadius: 99, background: `linear-gradient(180deg, #FFE08A, ${GOLD})`, color: "#2B1A02", fontSize: 40, fontWeight: 800, boxShadow: "0 16px 40px rgba(0,0,0,0.25)", transform: "rotate(5deg)" }}>{C.t4.pill}</div>
    </div>
    <Source text={C.t4.source} top={1170} />
  </Frame>
);

/* ───────────── 6 · Truco 5: en el momento justo ───────────── */
export const Slide6: React.FC = () => (
  <Frame i={5}>
    <Head {...C.t5} />
    {/* ondas de "pasó cerca" */}
    {[0, 1, 2].map((k) => (
      <div key={k} style={{ position: "absolute", left: SLIDE.w / 2 - 330 - k * 46, top: 900 - k * 46, width: 660 + k * 92, height: 660 + k * 92, borderRadius: "50%", border: `3px solid rgba(143,227,192,${0.5 - k * 0.14})` }} />
    ))}
    {/* celular visto de frente, cortado abajo */}
    <div style={{ position: "absolute", left: (SLIDE.w - 700) / 2, top: 590, width: 700, height: 660, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "70px 70px 0 0", background: "linear-gradient(145deg, #2A2F3C, #0B0D13)", padding: "14px 14px 0" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: "58px 58px 0 0", background: "linear-gradient(170deg, #17264F 0%, #0B1330 55%, #2B1630 100%)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: "50%", top: 22, width: 150, height: 40, marginLeft: -75, borderRadius: 22, background: "#000" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 96, textAlign: "center", color: "rgba(255,255,255,0.8)", fontSize: 26, fontWeight: 600 }}>viernes</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 126, textAlign: "center", color: "#fff", fontSize: 132, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.1 }}>6:12</div>
          <div style={{ position: "absolute", left: 16, right: 16, top: 330 }}>
            <Notif title={C.t5.notifTitle} body={C.t5.notifBody} width={640} />
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 140, background: "linear-gradient(180deg, rgba(255,255,255,0), #FFFFFF)" }} />
    </div>
  </Frame>
);

/* ───────────── 7 · Cierre ───────────── */
export const Slide7: React.FC = () => (
  <Frame i={6} dark>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 196 }}>
      <div style={{ fontSize: 92, fontWeight: 800, lineHeight: 1.0, letterSpacing: "-0.045em" }}>
        <Rich text={C.cta.title} dark />
      </div>
      <div style={{ marginTop: 52, display: "flex", flexDirection: "column", gap: 28 }}>
        {C.cta.bullets.map((b) => (
          <div key={b} style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 38, fontWeight: 700 }}>
            <div style={{ width: 50, height: 50, flexShrink: 0, borderRadius: 99, background: MINT, color: G, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900 }}>✓</div>
            {b}
          </div>
        ))}
      </div>
    </div>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 770, display: "flex", alignItems: "center", gap: 36, padding: 34, borderRadius: 40, background: "rgba(6,35,27,0.55)", border: "2px solid rgba(143,227,192,0.35)" }}>
      <div style={{ padding: 10, background: "#fff", borderRadius: 20 }}>
        <QR size={200} />
      </div>
      <div>
        <div style={{ fontSize: 34, fontWeight: 800, color: MINT, letterSpacing: "0.02em" }}>{C.cta.start}</div>
        <div style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 66, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{C.cta.url}</div>
        <div style={{ marginTop: 14, fontSize: 30, fontWeight: 600, color: "rgba(246,242,234,0.85)", lineHeight: 1.25 }}>{C.cta.comment} 💬</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: PAD, right: PAD, top: 1118, textAlign: "center", fontSize: 32, fontWeight: 700, color: MINT }}>{C.cta.save}</div>
  </Frame>
);

export const SLIDES = [Slide1, Slide2, Slide3, Slide4, Slide5, Slide6, Slide7];
