import React from "react";
import * as THREE from "three";
import { COLORS, type V3 } from "../constants";
import { EASE, rand, seg } from "../motion";
import { Billboard, drawTexture, geo, Glow, Instances, type Inst } from "./primitives";
import { softTex } from "./Street";

const starTex = () =>
  drawTexture("star", 256, 256, (g, w) => {
    g.translate(w / 2, w / 2);
    for (const [r, a] of [[118, 0], [62, Math.PI / 4]] as const) {
      g.save();
      g.rotate(a);
      g.beginPath();
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        g.moveTo(0, 0);
        g.lineTo(9, 9);
        g.lineTo(r, 0);
        g.lineTo(9, -9);
      }
      g.fillStyle = "#fff";
      g.fill();
      g.restore();
    }
  });

/** Destello de cuatro puntas que aparece, gira y se va. */
export const Sparkle: React.FC<{ p: V3; t: number; at: number; size?: number; color?: string }> = ({ p, t, at, size = 0.5, color = "#FFFFFF" }) => {
  const k = (t - at) / 0.6;
  if (k <= 0 || k >= 1) return null;
  const s = Math.sin(k * Math.PI) * size;
  return (
    <Billboard position={p} scale={s} spin={k * 0.9}>
      <Glow size={[1.7, 1.7]} color={color} opacity={0.35} map={softTex()} order={9} />
      <Glow size={[2, 2]} color={color} map={starTex()} order={10} />
    </Billboard>
  );
};

export const Confetti: React.FC<{ t: number; at: number; origin: V3; n?: number; power?: number }> = ({ t, at, origin, n = 120, power = 1 }) => {
  const k = t - at;
  if (k <= 0 || k > 3.5) return null;
  const items: Inst[] = [];
  const C = [COLORS.mint, COLORS.amber, "#FFFFFF", "#E8755A", COLORS.car];
  for (let i = 0; i < n; i++) {
    const a = rand(i + 5) * Math.PI * 2;
    const v = (1.2 + rand(i + 50) * 3.2) * power;
    const up = (3.2 + rand(i + 90) * 4.2) * power;
    const drag = (1 - Math.exp(-k * 1.6)) / 1.6;
    const y = origin[1] + up * drag - 2.1 * k * k * 0.55;
    if (y < 0.03) continue;
    items.push({ p: [origin[0] + Math.cos(a) * v * drag, y, origin[2] + Math.sin(a) * v * drag], s: [0.085, 0.05, 0.008], r: [k * (4 + rand(i) * 7), k * (3 + rand(i + 1) * 6), i], c: C[i % C.length] });
  }
  return <Instances id="conf" geometry={() => new THREE.BoxGeometry(1, 1, 1)} items={items} max={n} mat={{ color: "#FFFFFF", rough: 0.5 }} />;
};

/** Nube de polvo (llantas al derrapar, polvareda al pasar los días). */
export const Dust: React.FC<{ puffs: { p: V3; age: number; life?: number; size?: number; id: number }[]; color?: string }> = ({ puffs, color = "#C9A67C" }) => (
  <>
    {puffs.map(({ p, age, life = 1.1, size = 0.6, id }) => {
      const k = age / life;
      if (k <= 0 || k >= 1) return null;
      return (
        <Billboard key={id} position={[p[0] + (rand(id) - 0.5) * k, p[1] + 0.15 + k * 0.7 * rand(id + 4), p[2] + (rand(id + 8) - 0.5) * k]} scale={size * (0.6 + 1.7 * EASE.out(k))}>
          <Glow size={[1, 1]} color={color} opacity={0.5 * (1 - k)} map={softTex()} additive={false} order={5} />
        </Billboard>
      );
    })}
  </>
);

/** Onda de cercanía: anillos menta que salen del lavadero por la calle. */
export const Wave: React.FC<{ center: V3; r: number; on: number }> = ({ center, r, on }) => {
  if (on <= 0.01) return null;
  const ring = (radius: number, w: number, o: number) =>
    radius > 0.1 ? (
      <mesh key={radius} position={center} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
        <ringGeometry args={[Math.max(0.001, radius - w), radius, 96]} />
        <meshBasicMaterial color={COLORS.mint} transparent opacity={o * on} depthWrite={false} toneMapped={false} fog={false} side={THREE.DoubleSide} />
      </mesh>
    ) : null;
  return (
    <group>
      {ring(r, 0.22, 1)}
      {ring(r, 3, 0.22)}
      {ring(r - 2.2, 0.12, 0.7)}
      {ring(r - 4.4, 0.1, 0.45)}
    </group>
  );
};

/** Chorros y gotas de agua. */
export const Water: React.FC<{ t: number; on: number; center: V3 }> = ({ t, on, center }) => {
  if (on <= 0.01) return null;
  const items: Inst[] = [];
  for (let i = 0; i < 150; i++) {
    const k = (t * (1.1 + rand(i) * 0.6) + rand(i + 20)) % 1;
    const side = i % 2 ? 1 : -1;
    const x = side * (2.6 - k * (1.7 + rand(i + 3)));
    const y = 2.9 - k * 0.4 - k * k * 2.3 * rand(i + 40);
    const z = (rand(i + 60) - 0.5) * 3.8;
    items.push({ p: [center[0] + x, y, center[2] + z], s: [0.022, 0.09, 0.022].map((v) => v * on) as V3, r: [0, 0, side * (0.9 - k * 0.7)] });
  }
  return <Instances id="drop" geometry={() => new THREE.SphereGeometry(1, 8, 6)} items={items} max={150} mat={{ color: "#CFF2FF", rough: 0.05, emissive: "#9FE4FF", glow: 0.5, opacity: 0.85 }} />;
};

/** Pompas que suben. */
export const Bubbles: React.FC<{ t: number; center: V3; spread: V3; n?: number; on?: number }> = ({ t, center, spread, n = 22, on = 1 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const k = (t * (0.16 + rand(i) * 0.14) + rand(i + 7)) % 1;
      const r = (0.05 + rand(i + 30) * 0.13) * on * Math.min(1, k * 6) * (k > 0.94 ? (1 - k) / 0.06 : 1);
      if (r < 0.004) return null;
      return (
        <mesh key={i} position={[center[0] + (rand(i + 50) - 0.5) * spread[0] + Math.sin(t * 1.4 + i) * 0.1, center[1] + k * spread[1], center[2] + (rand(i + 90) - 0.5) * spread[2]]} scale={r} geometry={geo("bub", () => new THREE.SphereGeometry(1, 18, 12))} renderOrder={6}>
          <meshPhysicalMaterial color="#E9FFF8" roughness={0.02} metalness={0} transparent opacity={0.36} envMapIntensity={3} iridescence={1} iridescenceIOR={1.3} depthWrite={false} />
        </mesh>
      );
    })}
  </>
);
export const fade = (t: number, a: number, b: number, d = 0.25) => seg(t, a, a + d, EASE.out) * (1 - seg(t, b - d, b, EASE.in));
