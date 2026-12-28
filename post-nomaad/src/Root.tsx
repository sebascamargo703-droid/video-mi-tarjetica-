import React from "react";
import { Still } from "remotion";
import "./fonts";
import { Pantalla, PANTALLA } from "./Pantalla";
import { Post, POST } from "./Post";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Post del feed, 4:5 */}
    <Still id="Post" component={Post} width={POST.w} height={POST.h} />
    {/* Pantalla del celular que usa la escena 3D */}
    <Still id="Pantalla" component={Pantalla} width={PANTALLA.w} height={PANTALLA.h} />
  </>
);
