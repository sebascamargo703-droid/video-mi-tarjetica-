import React from "react";
import * as THREE from "three";
import { geo } from "./primitives";

/** Boca que sonríe y se abre con la voz (la usan la camioneta y las personas). */
export const Mouth: React.FC<{ w: number; h: number; smile: number; open: number; line?: number; floor?: number }> = ({ w, h, smile, open, line = 0.09, floor = -Infinity }) => {
  const s = Math.round(smile * 20) / 20;
  const o = Math.round(Math.max(0, open) * 20) / 20;
  const x = w * (1 - o * 0.16 + Math.max(0, s) * 0.12);
  const corner = s * h * 0.42;
  const up = -s * h * 0.12 + o * h * 0.1;
  const low = Math.max(floor, -s * h * 0.42 - o * h * 0.98 - line * h * 1.4);
  const r = h * line;
  const top = (u: number) => up + (corner - up) * u * u;
  const key = `${w}|${h}|${s}|${o}|${line}`;
  const make = () => {
    const sh = new THREE.Shape();
    const ctl = (8 * low - 2 * (corner - r * 1.6)) / 6;
    sh.moveTo(-x, corner);
    sh.quadraticCurveTo(0, 2 * up - corner, x, corner);
    sh.quadraticCurveTo(x + r, corner - r, x, corner - r * 1.6);
    sh.bezierCurveTo(x * 0.72, ctl, -x * 0.72, ctl, -x, corner - r * 1.6);
    sh.quadraticCurveTo(-x - r, corner - r, -x, corner);
    return new THREE.ShapeGeometry(sh, 20);
  };
  const gape = up - low;
  const teeth = s > 0.3 && gape > h * 0.42;
  return (
    <group>
      <mesh geometry={geo(`mouth${key}`, make)}>
        <meshStandardMaterial color="#3A1016" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {teeth ? (
        <mesh
          geometry={geo(`teeth${key}`, () => {
            const sh = new THREE.Shape();
            const N = 16;
            const U = 0.74;
            const H = Math.min(gape * 0.3, h * 0.24);
            for (let i = 0; i <= N; i++) {
              const u = -U + (2 * U * i) / N;
              if (i) sh.lineTo(u * x, top(u) - r * 0.35);
              else sh.moveTo(u * x, top(u) - r * 0.35);
            }
            for (let i = N; i >= 0; i--) {
              const u = -U + (2 * U * i) / N;
              sh.lineTo(u * x, top(u) - r * 0.35 - H * (1 - 0.75 * (u / U) ** 4));
            }
            return new THREE.ShapeGeometry(sh);
          })}
          position={[0, 0, w * 0.008]}
        >
          <meshStandardMaterial color="#FFFDF6" roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {o > 0.2 ? (
        <mesh geometry={geo("tongue", () => new THREE.CircleGeometry(1, 24))} position={[0, low + gape * 0.24, w * 0.006]} scale={[x * 0.42, gape * 0.17, 1]}>
          <meshStandardMaterial color="#E2606B" roughness={0.5} />
        </mesh>
      ) : null}
    </group>
  );
};
