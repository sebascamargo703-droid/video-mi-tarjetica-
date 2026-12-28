import React from "react";
import { Audio, staticFile } from "remotion";
import { AUDIO } from "./constants";

/** Voz + música + efectos. La música ya viene con el volumen bajado bajo la voz (scripts/make-audio.py). */
export const Soundtrack: React.FC = () => (
  <>
    {Object.values(AUDIO).map((a) => (
      <Audio key={a.file} src={staticFile(a.file)} volume={a.volume} />
    ))}
  </>
);
