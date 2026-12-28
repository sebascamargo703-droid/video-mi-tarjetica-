import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES, TEXTS } from "../constants";
import { EASE } from "../motion";
import type { CamKey } from "../story";
import { Headline } from "../ui/Headline";

const S = SCENES.calle;

/**
 * 2 · LA CALLE — la cámara retrocede, atraviesa la vidriera y sale al andén.
 * Andrés entra por la izquierda y la cámara lo acompaña (claves `follow`)
 * mientras pasa frente a la barbería sin mirarla.
 */
export const calleCam: CamKey[] = [
  { t: S.from + 1.6, pos: [-0.85, 1.45, 4.3], target: [-0.9, 2.32, 0], fov: 52, ease: EASE.inOut },
  { t: S.from + 2.7, pos: [1.5, 1.35, 4.2], target: [0.3, 2.05, -0.3], fov: 51, follow: true, ease: EASE.inOut },
  { t: S.to - 0.35, pos: [1.9, 1.3, 3.9], target: [0.15, 1.86, -0.3], fov: 48, follow: true, ease: EASE.soft },
];

export const Scene2Calle: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = S.from + useCurrentFrame() / fps;
  return (
    <AbsoluteFill>
      <Headline text={TEXTS.calle} size={142} t={t} from={S.from + 1.25} to={S.to - 0.05} />
    </AbsoluteFill>
  );
};
