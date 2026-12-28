import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/** La escena ya trae la frase en neón (logo de NØMAAD + "ahora usa" + Mi Tarjetica): aquí solo se cierra el encuadre. */
export const POST = { w: 1080, h: 1350 } as const;

export const Post: React.FC = () => (
  <AbsoluteFill style={{ background: "#071F1A" }}>
    <Img src={staticFile("escena.png")} style={{ width: POST.w, height: POST.h }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 46%, transparent 62%, rgba(2,14,11,0.42) 100%)" }} />
  </AbsoluteFill>
);
