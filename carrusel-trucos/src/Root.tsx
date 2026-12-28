import React from "react";
import { Still } from "remotion";
import "./fonts";
import { SLIDE, SLIDES } from "./Slides";

/** 7 láminas 1080×1350: Carrusel-01 … Carrusel-07. */
export const RemotionRoot: React.FC = () => (
  <>
    {SLIDES.map((C, i) => (
      <Still key={i} id={`Carrusel-${String(i + 1).padStart(2, "0")}`} component={C} width={SLIDE.w} height={SLIDE.h} />
    ))}
  </>
);
