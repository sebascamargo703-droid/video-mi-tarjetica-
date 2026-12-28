import React from "react";
import { Composition, Still } from "remotion";
import { VIDEO } from "./constants";
import "./fonts";
import { Lavame } from "./Lavame";
import { Portada } from "./Portada";
import { FRAMES } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Lavame" component={Lavame} defaultProps={{ mute: false }} durationInFrames={FRAMES} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <Still id="Portada" component={Portada} width={VIDEO.width} height={VIDEO.height} />
  </>
);
