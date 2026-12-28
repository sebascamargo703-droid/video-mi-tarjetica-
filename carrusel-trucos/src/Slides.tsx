import React from "react";
import { AbsoluteFill } from "remotion";
import { COPY as C } from "./copy";
import { FONT } from "./fonts";
import { LogoMark } from "./LogoMark";

/**
 * Carrusel "¿Cuál tarjeta se llena más?" (7 láminas de 1080×1350).
 * Color pleno distinto por lámina, titular que llena el ancho y, abajo, la tira de 7
 * sellos de tinta que se va llenando al deslizar (reemplaza los puntos de avance).
 */
export const SLIDE = { w: 1080, h: 1350 } as const;
const PAD = 84;
const W = SLIDE.w - PAD * 2;
const G = "#0E5244";
const DEEP = "#062A22";
const MINT = "#8FE3C0";
const PAPER = "#F6F2EA";
const INK = "#0B1F19";
const GOLD = "#FFC24B";

type Theme = { bg: string; text: string; soft: string; ink: string; slot: string };
const T: Record<"green" | "mint" | "deep" | "paper", Theme> = {
  green: { bg: G, text: PAPER, soft: "#CFE5DB", ink: MINT, slot: "rgba(246,242,234,0.38)" },
  mint: { bg: MINT, text: DEEP, soft: "#134A3C", ink: G, slot: "rgba(6,42,34,0.35)" },
  deep: { bg: DEEP, text: PAPER, soft: "#BFD8CD", ink: MINT, slot: "rgba(246,242,234,0.32)" },
  paper: { bg: PAPER, text: INK, soft: "#41544C", ink: G, slot: "rgba(11,31,25,0.3)" },
};

/** Filtros de tinta (chico y grande): borde apenas irregular y pocas zonas sin tinta. */
const SEEDS = [3, 8, 14, 21, 29, 35, 44];
const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {SEEDS.flatMap((seed, i) =>
      [
        { id: `tinta${i}`, wob: 0.05, disp: 3, grain: 0.16, cut: 5.3 },
        { id: `tintaG${i}`, wob: 0.022, disp: 6, grain: 0.09, cut: 5.2 },
      ].map((f) => (
        <filter key={f.id} id={f.id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency={f.wob} numOctaves={2} seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={f.disp} result="d" />
          <feTurbulence type="fractalNoise" baseFrequency={f.grain} numOctaves={4} seed={seed + 50} result="m" />
          <feColorMatrix in="m" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 ${f.cut}`} result="huecos" />
          <feComposite in="d" in2="huecos" operator="in" />
        </filter>
      )),
    )}
  </svg>
);

/** Sello de caucho con el isotipo de Mi Tarjetica. */
const InkStamp: React.FC<{ size: number; color: string; k?: number; rot?: number }> = ({ size, color, k = 0, rot = 0 }) => (
  <div style={{ width: size, height: size, transform: `rotate(${rot}deg)`, filter: `url(#tinta${size > 160 ? "G" : ""}${k % 7})` }}>
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}>
      <circle cx={50} cy={50} r={46} fill="none" stroke={color} strokeWidth={5} />
      <circle cx={50} cy={50} r={38.5} fill={color} />
      <g transform="translate(26 36.4) scale(0.0558)">
        <rect x={43.5} y={43.5} width={773} height={400} rx={128} fill="none" stroke="var(--hueco)" strokeWidth={87} />
        <circle cx={237} cy={244} r={58} fill="var(--hueco)" />
        <circle cx={448} cy={244} r={79} fill="var(--hueco)" />
        <circle cx={677} cy={244} r={95} fill="var(--hueco)" />
      </g>
    </svg>
  </div>
);
const Slot: React.FC<{ size: number; color: string; label?: string }> = ({ size, color, label }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", border: `${Math.max(3, size * 0.03)}px dashed ${color}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.text, fontWeight: 600, fontSize: size * 0.24, color }}>{label}</div>
);

const ROT = [-9, 6, -4, 11, -7, 4, -5];
/** Tira de avance: 7 sellos; `n` puestos. El último lugar es el premio. */
const Tracker: React.FC<{ n: number; t: Theme }> = ({ n, t }) => {
  const size = 104;
  return (
    <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 84, display: "flex", justifyContent: "space-between" }}>
      {ROT.map((r, i) => (i < n ? <InkStamp key={i} size={size} color={t.ink} k={i} rot={r} /> : <Slot key={i} size={size} color={t.slot} label={i === 6 ? "premio" : undefined} />))}
    </div>
  );
};

const Frame: React.FC<{ i: number; theme: keyof typeof T; tracker?: boolean; children: React.ReactNode }> = ({ i, theme, tracker = true, children }) => {
  const t = T[theme];
  return (
    <AbsoluteFill style={{ background: t.bg, color: t.text, fontFamily: FONT.text, overflow: "hidden", ["--hueco" as string]: t.bg }}>
      <InkDefs />
      {children}
      {tracker ? <Tracker n={i + 1} t={t} /> : null}
    </AbsoluteFill>
  );
};

const Title: React.FC<{ text: string; size: number; top: number }> = ({ text, size, top }) => (
  <div style={{ position: "absolute", left: PAD - size * 0.035, top, fontSize: size, fontWeight: 800, lineHeight: 0.99, letterSpacing: "-0.042em", whiteSpace: "pre" }}>{text}</div>
);
const Body: React.FC<{ text: string; top: number; width?: number; color: string; size?: number }> = ({ text, top, width = W, color, size = 46 }) => (
  <div style={{ position: "absolute", left: PAD, top, width, fontSize: size, fontWeight: 600, lineHeight: 1.27, letterSpacing: "-0.012em", color }}>{text}</div>
);
const Source: React.FC<{ text: string; color: string; top: number }> = ({ text, color, top }) => <div style={{ position: "absolute", left: PAD, right: PAD, top, fontSize: 27, fontWeight: 400, color }}>{text}</div>;

/** Tarjeta de cartulina vista desde arriba, con sellos de tinta. */
const PaperCard: React.FC<{ letter: string; w: number; total: number; cols: number; done: number }> = ({ letter, w, total, cols, done }) => {
  const pad = 30;
  const gap = 16;
  const side = 142;
  const cell = (w - pad * 2 - side - gap * (cols - 1)) / cols;
  return (
    <div style={{ width: w, boxSizing: "border-box", padding: pad, borderRadius: 14, background: PAPER, color: DEEP, display: "flex", alignItems: "center", boxShadow: "0 2px 0 #D9D2C2, 0 34px 60px rgba(3,24,19,0.45)", ["--hueco" as string]: PAPER }}>
      <div style={{ width: side, fontSize: 158, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.8 }}>{letter}</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap }}>
        {Array.from({ length: total }).map((_, i) => (i < done ? <InkStamp key={i} size={cell} color={G} k={i + 2} rot={i ? 8 : -10} /> : <Slot key={i} size={cell} color="rgba(6,42,34,0.38)" />))}
      </div>
    </div>
  );
};

const Wordmark: React.FC = () => (
  <div style={{ position: "absolute", left: PAD, top: 72, display: "flex", alignItems: "center", gap: 14 }}>
    <LogoMark height={25} color={PAPER} />
    <div style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 44, lineHeight: 1, color: PAPER }}>Mi Tarjetica</div>
  </div>
);

/* 1 · La pregunta */
export const Slide1: React.FC = () => (
  <Frame i={0} theme="green">
    <Wordmark />
    <Title text={C.s1.title} size={133} top={140} />
    <Body text={C.s1.body} top={422} color={T.green.soft} />
    <div style={{ position: "absolute", left: PAD - 4, top: 506, transform: "rotate(-1.6deg)" }}>
      <PaperCard letter="A" w={684} total={8} cols={4} done={0} />
    </div>
    <div style={{ position: "absolute", right: PAD - 34, top: 806, transform: "rotate(1.4deg)" }}>
      <PaperCard letter="B" w={740} total={10} cols={5} done={2} />
    </div>
    <div style={{ position: "absolute", left: PAD, bottom: 206, fontSize: 34, fontWeight: 600, color: MINT }}>{C.s1.gift}</div>
  </Frame>
);

/* 2 · La respuesta: dos columnas a escala */
const Column: React.FC<{ letter: string; pct: number; color: string; text: string }> = ({ letter, pct, color, text }) => (
  <div style={{ width: (W - 28) / 2, height: pct * 14.6, background: color, color: text, borderRadius: "18px 18px 0 0", boxSizing: "border-box", padding: "26px 34px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
    <div style={{ fontSize: 60, fontWeight: 800, lineHeight: 1 }}>{letter}</div>
    <div style={{ fontSize: 148, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.86 }}>{pct}%</div>
  </div>
);
export const Slide2: React.FC = () => (
  <Frame i={1} theme="mint">
    <Title text={C.s2.title} size={133} top={72} />
    <Body text={C.s2.body} top={362} color={T.mint.soft} size={42} />
    <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 270, display: "flex", gap: 28, alignItems: "flex-end" }}>
      <Column letter="A" pct={C.s2.a} color="#5FB996" text={DEEP} />
      <Column letter="B" pct={C.s2.b} color={DEEP} text={PAPER} />
    </div>
    <Source text={C.s2.source} color={T.mint.soft} top={1096} />
  </Frame>
);

/* 3 · Por qué */
export const Slide3: React.FC = () => (
  <Frame i={2} theme="deep">
    <Title text={C.s3.title} size={142} top={72} />
    <Body text={C.s3.body} top={570} width={470} color={T.deep.soft} />
    <div style={{ position: "absolute", left: 590, top: 520 }}>
      <InkStamp size={620} color={MINT} k={3} rot={-14} />
    </div>
  </Frame>
);

/* 4 · El efecto de estar cerca */
export const Slide4: React.FC = () => (
  <Frame i={3} theme="paper">
    <div style={{ position: "absolute", left: PAD - 22, top: 40, fontSize: 428, fontWeight: 800, letterSpacing: "-0.065em", lineHeight: 0.95, color: G }}>{C.s4.big}</div>
    <div style={{ position: "absolute", left: PAD, top: 476, fontSize: 88, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.04, whiteSpace: "pre-line" }}>{C.s4.title}</div>
    <Body text={C.s4.body} top={744} color={T.paper.soft} size={50} />
    <Source text={C.s4.source} color={T.paper.soft} top={1096} />
  </Frame>
);

/** Tarjeta digital en el celular (vista de la app, simplificada). */
const PhoneCard: React.FC = () => {
  const cell = 116;
  return (
    <div style={{ width: 800, padding: 16, borderRadius: 84, background: "#0A0F0D" }}>
      <div style={{ borderRadius: 70, background: PAPER, color: DEEP, padding: "54px 56px 200px", ["--hueco" as string]: PAPER }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontWeight: 800, letterSpacing: "-0.03em" }}>
          <span style={{ fontSize: 50 }}>Café Origen</span>
          <span style={{ fontSize: 58, color: G }}>Te faltan 2</span>
        </div>
        <div style={{ marginTop: 34, display: "grid", gridTemplateColumns: `repeat(5, ${cell}px)`, justifyContent: "space-between", rowGap: 22 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} style={{ width: cell, height: cell, borderRadius: "50%", boxSizing: "border-box", background: i < 8 ? G : "transparent", border: i < 8 ? "none" : `4px dashed ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{i < 8 ? <LogoMark height={34} color={PAPER} /> : null}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 5 · Que se vea */
export const Slide5: React.FC = () => (
  <Frame i={4} theme="green">
    <div style={{ position: "absolute", left: (SLIDE.w - 832) / 2, top: 676 }}>
      <PhoneCard />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 226, background: G }} />
    <Title text={C.s5.title} size={136} top={72} />
    <Body text={C.s5.body} top={516} color={T.green.soft} />
  </Frame>
);

/* 6 · En el momento justo */
export const Slide6: React.FC = () => (
  <Frame i={5} theme="mint">
    <Title text={C.s6.title} size={150} top={72} />
    {/* ondas de cercanía que salen de la notificación */}
    <svg width={SLIDE.w} height={SLIDE.h} style={{ position: "absolute", inset: 0, maskImage: "linear-gradient(180deg, transparent 0 555px, #000 700px 1050px, transparent 1130px)" }}>
      {[230, 350, 480, 620].map((r, i) => (
        <circle key={r} cx={540} cy={850} r={r} fill="none" stroke={G} strokeWidth={5} opacity={0.5 - i * 0.11} />
      ))}
    </svg>
    <div style={{ position: "absolute", left: 56, right: 56, top: 742, padding: "40px 40px", borderRadius: 54, background: "#FFFFFF", color: "#10131F", display: "flex", gap: 32, alignItems: "center", boxShadow: "0 40px 80px rgba(6,42,34,0.35)" }}>
      <div style={{ width: 136, height: 136, flexShrink: 0, borderRadius: 34, background: G, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <LogoMark height={50} color="#FFFFFF" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 48, fontWeight: 800, letterSpacing: "-0.025em" }}>{C.s6.notifTitle}</span>
          <span style={{ fontSize: 34, color: "#6B7084" }}>ahora</span>
        </div>
        <div style={{ marginTop: 8, fontSize: 46, fontWeight: 600, lineHeight: 1.2, color: "#2A2F40" }}>{C.s6.notifBody}</div>
      </div>
    </div>
  </Frame>
);

/* 7 · Tarjeta completa */
export const Slide7: React.FC = () => (
  <Frame i={6} theme="green" tracker={false}>
    <Wordmark />
    <Title text={C.s7.title} size={158} top={140} />
    <div style={{ position: "absolute", left: PAD - 8, top: 494, width: W + 16, display: "flex", flexWrap: "wrap", justifyContent: "space-between", rowGap: 18 }}>
      {ROT.map((r, i) => (
        <InkStamp key={i} size={208} color={i === 6 ? GOLD : MINT} k={i} rot={r} />
      ))}
      <div style={{ width: 208, height: 208, display: "flex", alignItems: "center", fontSize: 84, fontWeight: 800, letterSpacing: "-0.05em", color: GOLD }}>7/7</div>
    </div>
    <Body text={C.s7.body} top={976} color={PAPER} size={46} />
    <div style={{ position: "absolute", left: PAD, right: PAD, bottom: 84, display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ padding: "26px 38px", borderRadius: 22, background: PAPER, color: G, fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{C.s7.cta}</div>
      <div style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.25 }}>{C.s7.ctaNote}</div>
    </div>
  </Frame>
);

export const SLIDES = [Slide1, Slide2, Slide3, Slide4, Slide5, Slide6, Slide7];
