import React from "react";
import * as THREE from "three";
import { BUSINESS, COLORS } from "../constants";
import { rand } from "../motion";
import { BAY } from "./Street";
import { Box, Builder, Cyl, drawTexture, Glow, Instances, type Inst, Static, useTextTexture } from "./primitives";

/** El lavadero: bahía abierta con techo a rayas, baldosa, letrero con burbujas y rodillos. */
const cx = (BAY.x0 + BAY.x1) / 2;
const w = BAY.x1 - BAY.x0;
export const SPOT: [number, number, number] = [cx, 0, -8.3];

const shell = (b: Builder) => {
  const zc = (BAY.zFront + BAY.zBack) / 2;
  const d = BAY.zFront - BAY.zBack;
  b.box([w, 0.06, d + 2.2], "#A9B9B4", [cx, 0.03, zc + 1.1]);
  b.box([w - 1.2, 0.02, 0.22], "#5D6B68", [cx, 0.07, BAY.zFront + 0.2]);
  for (let i = 0; i < 9; i++) b.box([0.5, 0.025, 0.04], "#39433F", [cx - 3.4 + i * 0.85, 0.075, BAY.zFront + 0.2]);
  // columnas
  for (const x of [BAY.x0 + 0.15, BAY.x1 - 0.15]) b.box([0.34, 4.1, 0.34], "#F6F2EA", [x, 2.05, BAY.zFront]);
  // techo
  b.box([w + 0.5, 0.28, d + 0.6], "#F6F2EA", [cx, 4.2, zc]);
  // toldo a rayas
  const n = 13;
  for (let i = 0; i < n; i++) b.box([(w + 0.5) / n, 0.7, 0.06], i % 2 ? "#F6F2EA" : COLORS.green, [BAY.x0 - 0.25 + ((i + 0.5) * (w + 0.5)) / n, 3.92, BAY.zFront + 0.42], [-0.35, 0, 0]);
  // utilería: baldes, estante, botellas, toallas
  b.cyl(0.24, 0.42, "#F2B632", [BAY.x0 + 1.0, 0.27, -7.1], [0, 0, 0], 0.29, 16);
  b.cyl(0.24, 0.42, "#E8755A", [BAY.x1 - 1.0, 0.27, -6.9], [0, 0, 0], 0.29, 16);
  b.ico(0.2, "#FFFFFF", [BAY.x0 + 0.98, 0.52, -7.1]);
  b.ico(0.16, "#FFFFFF", [BAY.x0 + 1.12, 0.5, -7.0]);
  for (const s of [0, 1]) {
    b.box([2.0, 0.08, 0.45], "#8A5A3C", [BAY.x0 + 1.5, 1.5 + s * 0.75, BAY.zBack + 0.35]);
    for (let i = 0; i < 6; i++) {
      const c = ["#E8755A", "#F2C14E", "#4FB0A5", "#7E9BD1"][(i + s) % 4];
      b.cyl(0.09, 0.36, c, [BAY.x0 + 0.72 + i * 0.31, 1.72 + s * 0.75, BAY.zBack + 0.35], [0, 0, 0], 0.08, 12);
      b.cyl(0.035, 0.1, "#F6F2EA", [BAY.x0 + 0.72 + i * 0.31, 1.95 + s * 0.75, BAY.zBack + 0.35], [0, 0, 0], 0.035, 8);
    }
  }
  b.cyl(0.42, 0.16, "#2B6CB0", [BAY.x1 - 1.1, 1.9, BAY.zBack + 0.2], [Math.PI / 2, 0, 0], 0.42, 22);
  b.cyl(0.24, 0.2, "#F6F2EA", [BAY.x1 - 1.1, 1.9, BAY.zBack + 0.2], [Math.PI / 2, 0, 0], 0.24, 18);
};
const tiles = () => {
  const t = drawTexture("tiles", 512, 512, (g, W, H) => {
    g.fillStyle = "#B9CCC5";
    g.fillRect(0, 0, W, H);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const c = 226 + rand(x * 8 + y) * 18;
        g.fillStyle = y === 5 ? "#5FCBA6" : `rgb(${c - 14},${c + 4},${c - 4})`;
        g.fillRect((x * W) / 8 + 2, (y * H) / 8 + 2, W / 8 - 4, H / 8 - 4);
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.4, 1.1);
  return t;
};

export const WashBay: React.FC<{ brushes?: number; spin?: number; on?: number }> = ({ brushes = 0, spin = 0, on = 1 }) => {
  const sign = useTextTexture(1400, 420, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.textAlign = "center";
    g.fillStyle = "#F6F2EA";
    g.font = "800 92px Inter";
    (g as unknown as { letterSpacing: string }).letterSpacing = "26px";
    g.fillText(BUSINESS.signTop, W / 2 + 13, 118);
    (g as unknown as { letterSpacing: string }).letterSpacing = "0px";
    g.font = "700 236px Fraunces";
    g.fillStyle = COLORS.mint;
    g.fillText(BUSINESS.signMain, W / 2, 340);
  });
  const bristles: Inst[] = [];
  if (brushes > 0.01)
    for (const s of [-1, 1])
      for (let i = 0; i < 80; i++) {
        const a = spin * s + i * 2.4;
        const y = 0.35 + ((i * 0.618) % 1) * 1.7;
        const R = 0.27;
        bristles.push({ p: [cx + s * (1.35 + (1 - brushes) * 1.8) + Math.cos(a) * R, y, -8.0 + Math.sin(a) * R], s: [0.34, 0.09, 0.05], r: [0, -a, 0], c: i % 3 === 0 ? "#F6F2EA" : i % 3 === 1 ? "#E8755A" : COLORS.mint });
      }
  return (
    <group>
      <Static id="wash" make={shell} />
      <mesh position={[cx, 2.05, BAY.zBack]} receiveShadow>
        <planeGeometry args={[w, 4.1]} />
        <meshStandardMaterial map={tiles()} roughness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s < 0 ? BAY.x0 : BAY.x1, 2.05, (BAY.zFront + BAY.zBack) / 2]} rotation={[0, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow castShadow>
          <planeGeometry args={[BAY.zFront - BAY.zBack, 4.1]} />
          <meshStandardMaterial map={tiles()} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* tubos de luz */}
      {[-2.3, 0, 2.3].map((x) => (
        <Box key={x} size={[0.16, 0.08, 4.6]} position={[cx + x, 4.02, -8.6]} color="#FFFFFF" emissive="#FFF6DF" glow={2.2 * on} cast={false} />
      ))}
      {/* letrero */}
      <group position={[cx, 5.0, BAY.zFront]} scale={[0.74, 0.74, 1]}>
      <group position={[-cx, -5.25, -BAY.zFront]}>
      <Box size={[5.6, 1.72, 0.22]} radius={0.1} position={[cx, 5.25, BAY.zFront + 0.12]} color={COLORS.green} rough={0.4} />
      {sign ? (
        <mesh position={[cx, 5.25, BAY.zFront + 0.24]}>
          <planeGeometry args={[5.2, 1.56]} />
          <meshBasicMaterial map={sign} transparent toneMapped={false} />
        </mesh>
      ) : null}
      </group>
      </group>
      {([[-2.2, 5.55, 0.34], [-2.42, 5.0, 0.2], [2.2, 5.6, 0.26], [2.42, 5.12, 0.38], [2.1, 4.5, 0.18]] as [number, number, number][]).map(([x, y, r], i) => (
        <mesh key={i} position={[cx + x, y, BAY.zFront + 0.25]}>
          <sphereGeometry args={[r, 22, 16]} />
          <meshStandardMaterial color="#DFF8F0" roughness={0.05} metalness={0.1} transparent opacity={0.72} envMapIntensity={2} emissive={COLORS.mint} emissiveIntensity={0.25} />
        </mesh>
      ))}
      {brushes > 0.01 ? (
        <>
          {[-1, 1].map((s) => (
            <Cyl key={s} r={0.14} h={2.2} position={[cx + s * (1.35 + (1 - brushes) * 1.8), 1.2, -8.0]} color="#39433F" />
          ))}
          <Instances id="bristle" geometry={() => new THREE.BoxGeometry(1, 1, 1)} items={bristles} max={170} mat={{ color: "#FFFFFF", rough: 0.8 }} cast />
        </>
      ) : null}
      <Glow size={[w - 1, 5]} position={[cx, 0.085, -8]} rotation={[-Math.PI / 2, 0, 0]} color="#DFFFF4" opacity={0.08} />
    </group>
  );
};
