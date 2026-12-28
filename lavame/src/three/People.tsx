import React from "react";
import * as THREE from "three";
import { COLORS, type V3 } from "../constants";
import { Mouth } from "./Mouth";
import { Ball, Beam, Box, Cyl } from "./primitives";

export type PersonState = {
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  lean?: number;
  handL?: V3; // en coordenadas del cuerpo (x+ = su izquierda)
  handR?: V3;
  thumb?: "L" | "R";
  smile?: number;
  open?: number;
  blink?: number;
  gaze?: [number, number];
  brow?: number;
};
type Look = { skin: string; shirt: string; pants: string; hair: string; style: "short" | "bun"; apron?: boolean; cap?: string };
export const JULIAN: Look = { skin: COLORS.skin, shirt: COLORS.shirt, pants: COLORS.jeans, hair: COLORS.hair, style: "short" };
export const LUZ: Look = { skin: COLORS.skinB, shirt: "#F6F2EA", pants: "#2E4668", hair: "#1A0F0B", style: "bun", apron: true };

/** Codo por dos huesos: hombro → codo → mano. */
const elbowOf = (s: V3, h: V3, l: number, pole: V3): V3 => {
  const S = new THREE.Vector3(...s);
  const H = new THREE.Vector3(...h);
  const d = Math.min(l * 1.98, S.distanceTo(H));
  const mid = S.clone().lerp(H, 0.5);
  const dir = H.clone().sub(S).normalize();
  const p = new THREE.Vector3(...pole);
  p.addScaledVector(dir, -p.dot(dir)).normalize();
  return mid.addScaledVector(p, Math.sqrt(Math.max(0, l * l - (d * d) / 4))).toArray() as V3;
};

/** Persona low-poly suave. Con `bust` se dibuja solo de la cintura para arriba (al volante). */
export const Person: React.FC<{ look: Look; s: PersonState; pos?: V3; yaw?: number; bust?: boolean; children?: React.ReactNode }> = ({ look, s, pos = [0, 0, 0], yaw = 0, bust = false }) => {
  const sh = 1.27;
  const L = 0.3;
  const hl: V3 = s.handL ?? [0.34, 0.76, 0.06];
  const hr: V3 = s.handR ?? [-0.34, 0.76, 0.06];
  const blink = s.blink ?? 0;
  const g = s.gaze ?? [0, 0];
  const arm = (x: number, hand: V3, thumb: boolean) => {
    const a: V3 = [x * 0.245, sh - 0.03, 0];
    const e = elbowOf(a, hand, L, [x * 0.9, -0.7, -0.35]);
    return (
      <group>
        <Ball r={0.088} position={a} color={look.shirt} />
        <Beam a={a} b={e} r={0.08} r2={0.068} color={look.shirt} />
        <Ball r={0.062} position={e} color={look.skin} />
        <Beam a={e} b={hand} r={0.056} r2={0.048} color={look.skin} />
        <Ball r={0.082} position={hand} scale={[1, 1.05, 0.85]} color={look.skin} />
        {thumb ? <Beam a={hand} b={[hand[0], hand[1] + 0.16, hand[2] + 0.01]} r={0.034} r2={0.03} color={look.skin} /> : null}
        {thumb ? <Ball r={0.032} position={[hand[0], hand[1] + 0.16, hand[2] + 0.01]} color={look.skin} /> : null}
      </group>
    );
  };
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      {bust ? null : (
        <>
          {[-1, 1].map((x) => (
            <React.Fragment key={x}>
              <Beam a={[x * 0.12, 0.08, 0]} b={[x * 0.115, 0.8, 0]} r={0.088} r2={0.108} color={look.pants} />
              <Box size={[0.17, 0.13, 0.3]} radius={0.055} position={[x * 0.125, 0.065, 0.045]} color={look.apron ? "#F2B632" : "#F0EDE6"} />
            </React.Fragment>
          ))}
        </>
      )}
      <group rotation={[s.lean ?? 0, 0, 0]}>
        <Cyl r={0.215} r2={0.235} h={0.52} position={[0, 1.02, 0]} scale={[1, 1, 0.74]} color={look.shirt} />
        <Ball r={0.235} position={[0, sh, 0]} scale={[1, 0.42, 0.74]} color={look.shirt} />
        {look.apron ? <Box size={[0.36, 0.66, 0.06]} radius={0.03} position={[0, 0.89, 0.152]} color={COLORS.apron} /> : null}
        {look.apron ? <Box size={[0.17, 0.13, 0.03]} radius={0.012} position={[0, 0.86, 0.19]} color={COLORS.mint} /> : null}
        {arm(1, hl, s.thumb === "L")}
        {arm(-1, hr, s.thumb === "R")}
        <Cyl r={0.075} h={0.14} position={[0, 1.37, 0]} color={look.skin} />
        <group position={[0, 1.42, 0]} rotation={[s.headPitch ?? 0, s.headYaw ?? 0, s.headRoll ?? 0]}>
          <group position={[0, 0.2, 0]}>
            <Box size={[0.36, 0.4, 0.34]} radius={0.13} color={look.skin} />
            {[-1, 1].map((x) => (
              <React.Fragment key={x}>
                <Ball r={0.05} position={[x * 0.185, -0.01, 0]} color={look.skin} />
                <group position={[x * 0.082, 0.025, 0.162]} scale={[1, 1 - 0.9 * blink, 0.5]}>
                  <Ball r={0.05} seg={18} color="#FFFFFF" rough={0.2} cast={false} />
                  <Ball r={0.03} seg={14} position={[g[0] * 0.018, g[1] * 0.018, 0.034]} color="#1A0E08" rough={0.1} cast={false} />
                  <Ball r={0.009} seg={8} position={[g[0] * 0.018 - 0.008, g[1] * 0.018 + 0.01, 0.066]} color="#FFFFFF" emissive="#FFFFFF" cast={false} />
                </group>
                <Box size={[0.085, 0.018, 0.02]} radius={0.008} position={[x * 0.084, 0.098 + (s.brow ?? 0) * 0.03, 0.166]} rotation={[0, 0, -x * 0.12]} color={look.hair} cast={false} />
              </React.Fragment>
            ))}
            <Ball r={0.032} position={[0, -0.035, 0.178]} color={look.skin} cast={false} />
            <group position={[0, -0.095, 0.171]}>
              <Mouth w={0.062} h={0.075} smile={s.smile ?? 0.6} open={s.open ?? 0} line={0.14} />
            </group>
            {/* pelo */}
            <Box size={[0.39, 0.15, 0.37]} radius={0.07} position={[0, 0.175, -0.012]} color={look.hair} />
            <Box size={[0.38, 0.26, 0.12]} radius={0.055} position={[0, 0.07, -0.145]} color={look.hair} />
            {look.style === "short" ? <Box size={[0.26, 0.1, 0.1]} radius={0.045} position={[0.03, 0.2, 0.14]} rotation={[0, 0, -0.12]} color={look.hair} /> : null}
            {look.style === "bun" ? <Ball r={0.105} position={[0, 0.29, -0.07]} color={look.hair} /> : null}
            {look.style === "bun" ? <Box size={[0.4, 0.045, 0.385]} radius={0.02} position={[0, 0.12, -0.005]} color={COLORS.amber} /> : null}
          </group>
        </group>
      </group>
    </group>
  );
};
