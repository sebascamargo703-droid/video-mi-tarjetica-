import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOMENTS as M, SAFE, SCENES, VIDEO } from "../constants";
import { EASE, pop, seg } from "../motion";
import type { CamKey } from "../story";
import { PHONE, PhoneLock } from "../ui/PhoneLock";

const S = SCENES.aviso;

/**
 * 3 · EL AVISO — la onda de cercanía sale de la barbería y alcanza a Andrés
 * (ProximityWave en three/Street.tsx). Luego la cámara baja a su celular; el 3D se
 * desenfoca (ver blurAt en story.ts) y el celular sube en primer plano con la
 * notificación de cercanía y la tarjeta 9/10.
 */
export const avisoCam: CamKey[] = [
  // sube para que se vea la onda de cercanía recorrer el piso hasta Andrés…
  { t: S.from + 0.75, pos: [1.9, 3.7, 5.0], target: [-0.95, 0.8, -0.5], fov: 51, follow: true, ease: EASE.inOut },
  { t: S.from + 1.3, pos: [1.7, 3.5, 4.7], target: [-0.6, 0.85, -0.4], fov: 50, follow: true, ease: EASE.soft },
  // …y baja a su lado mientras el celular toma el primer plano
  { t: S.from + 2.3, pos: [1.35, 1.5, 2.3], target: [0.05, 1.4, 0], fov: 40, follow: true, ease: EASE.inOut },
  { t: S.to - 0.3, pos: [1.1, 1.45, 2.1], target: [0.05, 1.4, 0], fov: 40, follow: true, ease: EASE.soft },
];

export const Scene3Aviso: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = S.from + useCurrentFrame() / fps;
  const inn = pop(t, M.phoneIn, false);
  const out = seg(t, M.phoneOut, M.phoneOut + 0.4, EASE.in);
  if (inn <= 0 || out >= 1) return null;
  const top = SAFE.top + (VIDEO.height - SAFE.top - SAFE.bottom - PHONE.h) / 2;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: (VIDEO.width - PHONE.w) / 2,
          top,
          transformOrigin: "50% 45%",
          transform: `translate(${(1 - inn) * 260 + out * 120}px, ${(1 - inn) * 1500 + out * 1700}px) rotate(${(1 - inn) * 14 + out * 8}deg) scale(${(0.7 + 0.3 * inn) * (1 + 0.05 * seg(t, M.notification, M.phoneOut, EASE.soft))})`,
        }}
      >
        <PhoneLock t={t} />
      </div>
    </AbsoluteFill>
  );
};
