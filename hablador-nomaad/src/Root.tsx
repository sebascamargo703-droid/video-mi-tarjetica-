import React from "react";
import { Still } from "remotion";
import "./fonts";
import { A4x2, A5, DosPorHoja, Hablador } from "./Hablador";

export const RemotionRoot: React.FC = () => (
  <>
    {/* A5 vertical a 300 ppp */}
    <Still id="Hablador" component={Hablador} width={A5.w} height={A5.h} />
    {/* A4 horizontal con 2 habladores para cortar */}
    <Still id="DosPorHoja" component={DosPorHoja} width={A4x2.w} height={A4x2.h} />
  </>
);
