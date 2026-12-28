import React from "react";
import { COLORS, TEXTS, VIDEO } from "../constants";
import { FONT } from "../fonts";
import { EASE, pop, rand, seg } from "../motion";
import { LogoMark } from "./LogoMark";

/** Contador de días mientras se empolva. */
export const DayCounter: React.FC<{ day: number; o: number }> = ({ day, o }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 205, textAlign: "center", fontFamily: FONT.text, fontWeight: 800, color: "#fff", opacity: o, letterSpacing: "-0.05em", lineHeight: 0.9, WebkitTextStroke: `22px ${COLORS.ink}`, paintOrder: "stroke fill" }}>
    <span style={{ fontSize: 110, letterSpacing: "0.02em" }}>{TEXTS.counter} </span>
    <span style={{ fontSize: 270, color: COLORS.sunny, fontVariantNumeric: "tabular-nums" }}>{day}</span>
  </div>
);

/** Los premios que puede escoger el dueño: caen como tiquetes y el último se marca. */
export const Rewards: React.FC<{ t: number; at: number; pick: number; out: number }> = ({ t, at, pick, out }) => (
  <>
    {TEXTS.rewards.map((r, i) => {
      const p = pop(t, at + i * 0.17);
      if (p <= 0) return null;
      const last = i === TEXTS.rewards.length - 1;
      const k = last ? pop(t, pick) : 0;
      const w = [640, 560, 860][i];
      return (
        <div key={i} style={{ position: "absolute", left: [90, 430, 110][i], top: [205, 372, 540][i], width: w, height: 142, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 34, fontFamily: FONT.text, fontWeight: 800, fontSize: last ? 80 : 72, letterSpacing: "-0.035em", whiteSpace: "nowrap", color: last ? COLORS.ink : [COLORS.green, "#fff"][i], background: [COLORS.cream, "#E8604A", COLORS.sunny][i], boxShadow: "0 24px 50px rgba(8,30,25,0.35)", transform: `translateY(${(1 - p) * -260 - out * 500}px) rotate(${[-4, 3.5, -2][i] + (1 - p) * 14}deg) scale(${1 + 0.1 * Math.max(0, k) * (last ? 1 : 0)})` }}>
          {r}
        </div>
      );
    })}
  </>
);

/** Cajita de comentario donde se escribe TARJETICA. */
export const CommentBox: React.FC<{ t: number; at: number; type: number; sent: number }> = ({ t, at, type, sent }) => {
  const p = pop(t, at);
  if (p <= 0) return null;
  const n = Math.round(seg(t, type, type + 0.62, (x) => x) * TEXTS.comment.length);
  const s = pop(t, sent);
  const press = t > sent - 0.08 && t < sent + 0.12 ? 0.86 : 1;
  return (
    <div style={{ position: "absolute", left: 66, right: 66, top: 1356, height: 158, borderRadius: 80, background: "#FFFFFF", boxShadow: `0 30px 70px rgba(8,24,20,0.45), 0 0 0 ${8 * Math.min(1, s)}px ${COLORS.mint}`, display: "flex", alignItems: "center", gap: 26, padding: "0 22px 0 26px", boxSizing: "border-box", fontFamily: FONT.text, transform: `translateY(${(1 - p) * 260}px) scale(${1 + 0.035 * Math.max(0, s) * Math.exp(-(t - sent) * 1.2)})` }}>
      <div style={{ width: 106, height: 106, borderRadius: "50%", background: `linear-gradient(160deg,#1D8A6E,${COLORS.green})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <LogoMark height={40} color={COLORS.cream} />
      </div>
      <div style={{ flex: 1, whiteSpace: "nowrap", fontWeight: n ? 800 : 600, fontSize: n ? 92 : 52, letterSpacing: n ? "-0.03em" : "-0.02em", color: n ? COLORS.green : "#8B9693" }}>
        {n ? TEXTS.comment.slice(0, n) : TEXTS.commentHint}
        <span style={{ display: "inline-block", width: 7, height: 84, marginLeft: 8, verticalAlign: "-12px", background: COLORS.green, opacity: t < sent && Math.sin(t * 14) > -0.2 ? 1 : 0 }} />
      </div>
      <div style={{ width: 114, height: 114, borderRadius: "50%", background: n >= TEXTS.comment.length ? COLORS.green : "#C9D3D0", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press})`, flexShrink: 0 }}>
        <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20 V5 M5.5 11 L12 4.5 L18.5 11" />
        </svg>
      </div>
    </div>
  );
};

/** Marca al cierre. */
export const Brand: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = pop(t, at);
  return p <= 0 ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", transform: `translateY(${(1 - p) * -260}px) scale(0.9)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "26px 48px 26px 42px", borderRadius: 40, background: COLORS.green, boxShadow: "0 24px 60px rgba(8,30,25,0.42)" }}>
        <LogoMark height={64} color={COLORS.mint} />
        <span style={{ fontFamily: FONT.brand, fontWeight: 700, fontSize: 82, lineHeight: 1, color: COLORS.cream, letterSpacing: "-0.02em" }}>mitarjetica.com</span>
      </div>
    </div>
  );
};

/** Transición: una ola de espuma tapa la pantalla y se escurre. */
export const FoamWipe: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const a = seg(t, at - 0.24, at - 0.01, EASE.soft);
  const b = seg(t, at + 0.01, at + 0.38, EASE.soft);
  if (a <= 0 || b >= 1) return null;
  const H = VIDEO.height;
  const top = H * 1.18 - a * H * 1.36;
  const bottom = H * 1.2 - b * H * 1.42;
  const bub = (n: number, y: number, seed: number) =>
    Array.from({ length: n }, (_, i) => {
      const r = 95 + rand(i + seed) * 105;
      return <circle key={`${seed}${i}`} cx={(i / (n - 1)) * VIDEO.width} cy={y + (rand(i * 3 + seed) - 0.5) * 90} r={r} fill="url(#foam)" />;
    });
  return (
    <svg width={VIDEO.width} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="foam" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="62%" stopColor="#F1FBF8" />
          <stop offset="100%" stopColor="#CBEBE2" />
        </radialGradient>
      </defs>
      <rect x={0} y={top} width={VIDEO.width} height={Math.max(0, bottom - top)} fill="#F6FDFB" />
      {bub(11, top, 11)}
      {bub(9, top + 120, 31)}
      {bub(11, bottom, 57)}
      {Array.from({ length: 26 }, (_, i) => {
        const y = top + 160 + rand(i + 90) * Math.max(0, bottom - top - 260);
        return bottom - top > 400 ? <circle key={i} cx={rand(i + 120) * VIDEO.width} cy={y} r={40 + rand(i + 150) * 95} fill="url(#foam)" opacity={0.85} /> : null;
      })}
    </svg>
  );
};
