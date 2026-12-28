import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BUSINESS, VIDEO } from "./constants";
import { EASE, pop, rand, seg } from "./motion";
import { daysAt, shotAt } from "./story";
import { Soundtrack } from "./Soundtrack";
import { Stage } from "./three/Stage";
import { City, Sky } from "./three/Street";
import { WashBay } from "./three/Wash";
import { cutsFoam, cutsWhip, E, L, M, T } from "./timeline";
import { Captions } from "./ui/Captions";
import { Brand, CommentBox, DayCounter, FoamWipe, Rewards } from "./ui/Overlays";
import { Phone } from "./ui/Phone";
import { StampCard } from "./ui/StampCard";

/** Grano de película muy leve para que el 3D no se vea plástico. */
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grano.png")})`, backgroundPosition: `${Math.round(rand(f) * 540)}px ${Math.round(rand(f + 99) * 540)}px`, opacity: 0.075, mixBlendMode: "overlay" }} />
);

export const World: React.FC<{ t: number }> = ({ t }) => {
  const s = shotAt(t);
  return (
    <Stage {...s}>
      <Sky tint={s.tint} />
      <City near={s.near} />
      <WashBay brushes={s.brushes ?? 0} spin={t * 9} />
      {s.nodes}
    </Stage>
  );
};

export const Lavame: React.FC<{ mute?: boolean }> = ({ mute = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const s = shotAt(t);
  // latigazo de cámara en los cortes secos
  let whip = 0;
  for (const c of cutsWhip) {
    if (t >= c - 0.1 && t < c) whip = -seg(t, c - 0.1, c, EASE.in);
    if (t >= c && t < c + 0.2) whip = 1 - seg(t, c, c + 0.2, EASE.out);
  }
  const blur = Math.abs(whip) * 22;
  const inCta = t >= T.cta;
  const inPhone = t >= T.aviso && t < T.vuelta;
  const phoneIn = pop(t, T.aviso, false) * (1 - seg(t, T.vuelta - 0.16, T.vuelta, EASE.in));
  const cardIn = pop(t, T.lavado + 0.5) * (1 - seg(t, M.premio - 0.32, M.premio - 0.08, EASE.in));
  const capY = inPhone ? 226 : inCta ? 1258 : t >= T.quince && t < T.dias ? 1360 : 1446;
  return (
    <AbsoluteFill style={{ background: "#2A1B3A", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${whip * 190}px) scale(${1 + Math.abs(whip) * 0.42})`, filter: blur > 0.6 ? `blur(${blur}px)` : undefined }}>
        <World t={t} />
      </AbsoluteFill>
      {s.dim ? <AbsoluteFill style={{ background: "linear-gradient(180deg, #0E2B2A 0%, #0E2B2A 55%, transparent 78%)", opacity: s.dim * 1.6 }} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(120% 78% at 50% 46%, transparent 58%, rgba(36,12,44,0.42) 100%)" }} />
      <Grain f={f} />

      {t >= T.dias && t < T.olvido ? <DayCounter day={daysAt(t)} o={seg(t, T.dias + 0.08, T.dias + 0.2) * (1 - seg(t, T.olvido - 0.2, T.olvido - 0.05))} /> : null}
      {inPhone ? (
        <div style={{ position: "absolute", left: (VIDEO.width - 700) / 2, top: 316, transformOrigin: "50% 0%", transform: `translateY(${(1 - phoneIn) * 1300}px) rotate(${(1 - phoneIn) * 14 - 1.2}deg) scale(${0.9 + 0.055 * seg(t, T.aviso, T.vuelta, EASE.soft)})` }}>
          <Phone t={t} at={M.notif} un={M.un} />
        </div>
      ) : null}
      {t >= T.lavado && t < M.premio ? (
        <div style={{ position: "absolute", left: 130, top: 176, transform: `translateY(${(1 - cardIn) * -760}px) rotate(${-3 + (1 - cardIn) * -10}deg)` }}>
          <StampCard width={820} t={t} filled={BUSINESS.stampsTotal - 1} stampAt={M.stamp} />
        </div>
      ) : null}
      {t >= M.premio - 0.2 && t < T.cta + 0.1 ? <Rewards t={t} at={M.premio - 0.12} pick={M.tu} out={seg(t, T.cta - 0.2, T.cta, EASE.in)} /> : null}
      {inCta ? <Brand t={t} at={L("comenta") - 0.15} /> : null}
      <Captions t={t} y={capY} hide={["lavame"]} />
      {inCta ? <CommentBox t={t} at={L("comenta") - 0.1} type={M.type - 0.05} sent={E("comenta") + 0.12} /> : null}
      {cutsFoam.map((c) => (
        <FoamWipe key={c} t={t} at={c} />
      ))}
      {mute ? null : <Soundtrack />}
    </AbsoluteFill>
  );
};
