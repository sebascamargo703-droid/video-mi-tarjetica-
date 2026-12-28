import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOMENTS as M, SCENES, TEXTS } from "../constants";
import { EASE } from "../motion";
import type { CamKey } from "../story";
import { Headline } from "../ui/Headline";

const S = SCENES.vuelta;

/**
 * 4 · LA VUELTA — la cámara se abre: Andrés mira atrás, gira y camina a la
 * puerta. La puerta se abre y la luz cálida inunda la calle. Termina con un
 * fundido corto a negro (fadeAt en story.ts).
 */
export const vueltaCam: CamKey[] = [
  { t: S.from + 1.2, pos: [6.0, 1.25, 4.7], target: [3.35, 1.85, 0.7], fov: 48, ease: EASE.inOut },
  { t: S.to - 0.05, pos: [3.9, 1.15, 4.5], target: [2.15, 1.85, 0], fov: 47, ease: EASE.inOut },
];

export const Scene4Vuelta: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = S.from + useCurrentFrame() / fps;
  return (
    <AbsoluteFill>
      <Headline text={TEXTS.vuelta} size={184} t={t} from={M.turn + 0.15} to={M.fadeOut + 0.1} />
    </AbsoluteFill>
  );
};
