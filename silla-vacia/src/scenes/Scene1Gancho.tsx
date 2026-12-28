import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, MOMENTS as M, SAFE, SCENES, TEXTS } from "../constants";
import { FONT } from "../fonts";
import { EASE, seg } from "../motion";
import type { CamKey } from "../story";
import { Typewriter } from "../ui/Typewriter";

const S = SCENES.gancho;

/**
 * 1 · GANCHO — plano cerrado sobre la silla vacía que se abre lento.
 * Cámara: arranca pegada al cuero y el cromo, y retrocede hasta mostrar la
 * silla sola bajo el cono de luz ámbar.
 */
export const ganchoCam: CamKey[] = [
  { t: S.from, pos: [-0.25, 1.25, -0.85], target: [-0.98, 1.68, -3.2], fov: 44 },
  { t: S.to, pos: [0.15, 1.45, -0.12], target: [-1.02, 1.62, -3.2], fov: 52, ease: EASE.soft },
];

/** Cuánto sigue visible el texto después de terminar la escena (se desvanece mientras la cámara sale). */
export const GANCHO_TAIL = 0.45;

export const Scene1Gancho: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = S.from + useCurrentFrame() / fps;
  const out = seg(t, S.to + GANCHO_TAIL - 0.45, S.to + GANCHO_TAIL, EASE.soft);
  const line: React.CSSProperties = {
    fontFamily: FONT.text,
    fontWeight: 800,
    letterSpacing: "-0.042em",
    lineHeight: 1.0,
    whiteSpace: "pre",
    textShadow: "0 6px 30px rgba(0,0,0,0.8), 0 0 80px rgba(5,10,24,0.9)",
  };
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: SAFE.top + 64 }}>
        <Typewriter text={TEXTS.hook1} t={t} start={M.hookLine1} cps={21} cursorColor={COLORS.amber} showCursor={t < M.hookLine2 - 0.1} style={{ ...line, fontSize: 176, color: COLORS.white }} />
        <Typewriter text={TEXTS.hook2} t={t} start={M.hookLine2} cps={26} cursorColor={COLORS.amber} showCursor={t >= M.hookLine2 - 0.1} style={{ ...line, fontSize: 84, lineHeight: 1.08, color: COLORS.amber, marginTop: 34 }} />
      </div>
    </AbsoluteFill>
  );
};
