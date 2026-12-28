import React from "react";
import * as THREE from "three";
import { COLORS } from "../constants";
import { rand } from "../motion";
import { Builder, drawTexture, geo, Glow, Static } from "./primitives";

/** Calle de barrio colombiano al atardecer. Vía en el eje x; el lavadero queda en z < 0. */
export const BAY = { x0: 3.6, x1: 12.4, zFront: -5.4, zBack: -12 };

const HOUSES = ["#F2C14E", "#4FB0A5", "#E8755A", "#F4E3C8", "#7E9BD1", "#D9647B", "#8FBF6A", "#F2A65A"];
const house = (b: Builder, x: number, side: number, i: number) => {
  const w = 4.6;
  const h = 3 + Math.floor(rand(i + 3) * 2.6) * 1.35;
  const d = 5;
  const zf = side * 6.1; // fachada
  const col = HOUSES[Math.floor(rand(i * 1.9 + 5) * HOUSES.length)];
  const f = -side; // hacia la calle
  b.box([w - 0.06, h, d], col, [x, h / 2, zf + side * (d / 2)]);
  b.box([w - 0.02, 0.7, 0.06], "#8A5A44", [x, 0.35, zf + f * 0.02]); // zócalo
  // techo de teja
  b.box([w + 0.3, 0.16, d + 0.5], "#A8492F", [x, h + 0.18, zf + side * (d / 2 - 0.1)], [side * 0.1, 0, 0]);
  const floors = Math.max(1, Math.round(h / 2.7));
  for (let k = 0; k < floors; k++) {
    const y = 1.5 + k * 2.4;
    if (y > h - 0.6) break;
    for (const s of [-1, 1]) {
      if (k === 0 && s === (rand(i) > 0.5 ? 1 : -1)) {
        b.box([1.0, 2.1, 0.08], "#5B3524", [x + s * 1.15, 1.05, zf + f * 0.05]);
        b.box([1.2, 0.1, 0.12], "#F6EBD6", [x + s * 1.15, 2.18, zf + f * 0.06]);
        continue;
      }
      const lit = rand(i * 7 + k * 3 + s) > 0.45;
      b.box([1.3, 1.25, 0.06], "#F6EBD6", [x + s * 1.15, y, zf + f * 0.03]);
      b.box([1.1, 1.05, 0.08], lit ? "#FFD98A" : "#3A4A63", [x + s * 1.15, y, zf + f * 0.05]);
      b.box([0.05, 1.05, 0.1], "#F6EBD6", [x + s * 1.15, y, zf + f * 0.06]);
      if (k > 0) {
        b.box([1.7, 0.08, 0.6], "#EFE3CF", [x + s * 1.15, y - 0.72, zf + f * 0.3]);
        for (let q = -3; q <= 3; q++) b.box([0.04, 0.5, 0.04], "#2B2B33", [x + s * 1.15 + q * 0.26, y - 0.45, zf + f * 0.56]);
        b.box([1.7, 0.05, 0.05], "#2B2B33", [x + s * 1.15, y - 0.2, zf + f * 0.56]);
        b.ico(0.16, "#E05A6B", [x + s * 1.15 - 0.4, y - 0.55, zf + f * 0.5]);
        b.ico(0.18, "#5E9A4B", [x + s * 1.15 + 0.3, y - 0.55, zf + f * 0.5]);
      }
    }
  }
};
const tree = (b: Builder, x: number, z: number, k: number, i: number) => {
  b.cyl(0.13 * k, 1.9 * k, "#6B4630", [x, 0.95 * k, z], [0, 0, 0], 0.09 * k, 8);
  const g = ["#4E8A48", "#659E4F", "#3F7643"];
  for (let q = 0; q < 6; q++) b.ico((0.62 + rand(i + q) * 0.3) * k, g[q % 3], [x + (rand(i * 3 + q) - 0.5) * 1.2 * k, (2.1 + rand(i * 5 + q) * 0.9) * k, z + (rand(i * 7 + q) - 0.5) * 1.1 * k]);
};
const lamp = (b: Builder, x: number, z: number, f: number) => {
  b.cyl(0.07, 5, "#39343F", [x, 2.5, z], [0, 0, 0], 0.05, 8);
  b.box([0.08, 0.08, 1.4], "#39343F", [x, 4.95, z + f * 0.65]);
  b.box([0.24, 0.1, 0.5], "#FFE9B8", [x, 4.88, z + f * 1.3]);
};

const near = (b: Builder) => {
  for (let i = 0; i < 24; i++) house(b, -54 + i * 4.7, 1, i + 40);
  for (let i = 0; i < 12; i++) tree(b, -45.8 + i * 9.1, 4.9, 1.05, i * 13 + 5);
  for (let i = 0; i < 12; i++) if (i !== 7) lamp(b, -48 + i * 9.1, 3.7, -1); // el 7 estorba a la grúa del cierre
};
const city = (b: Builder) => {
  // andenes y calle
  b.box([110, 0.1, 6.4], COLORS.road, [0, -0.05, 0]);
  for (const s of [-1, 1]) {
    b.box([110, 0.16, 3], COLORS.walk, [0, 0.04, s * 4.7]);
    b.box([110, 0.18, 0.18], "#D8C7B8", [0, 0.045, s * 3.24]);
  }
  for (let x = -54; x < 54; x += 3) b.box([1.5, 0.012, 0.14], COLORS.line, [x, 0.006, 0]);
  b.box([110, 0.1, 60], "#8E7B70", [0, -0.09, 0]);
  for (let i = 0; i < 24; i++) {
    const x = -54 + i * 4.7;
    if (x < BAY.x0 - 2.6 || x > BAY.x1 + 2.4) house(b, x, -1, i);
  }
  for (let i = 0; i < 12; i++) {
    const x = -50 + i * 9.1;
    if (x < BAY.x0 - 1 || x > BAY.x1 + 1) tree(b, x, -4.6, 1, i * 11);
  }
  // cables de luz
  for (const [z, y] of [[-4.0, 6.7], [-4.3, 6.45], [4.3, 6.6]]) b.box([110, 0.025, 0.025], "#2B2430", [0, y, z]);
};
const hills = (b: Builder) => {
  const H: { a: number; R: number; r: number; h: number }[] = [];
  for (let i = 0; i < 22; i++) {
    const q = { a: (i / 22) * Math.PI * 2 + 0.1, R: 96 + rand(i) * 8, r: 20 + rand(i + 4) * 9, h: 11 + rand(i + 9) * 11 };
    H.push(q);
    b.ico(1, ["#86547C", "#94607F", "#784C75"][i % 3], [Math.cos(q.a) * q.R, -1, Math.sin(q.a) * q.R], [q.r, q.h, q.r], 2);
  }
  // casitas pegadas a la ladera
  for (let i = 0; i < 420; i++) {
    const q = H[i % H.length];
    if (Math.cos(q.a) > 0.85) continue; // a contraluz del sol no se ven
    const side = (rand(i + 50) - 0.5) * 1.5;
    const up = 0.1 + rand(i + 70) * 0.55;
    const r = q.r * Math.sqrt(Math.max(0, 1 - up * up));
    const a = q.a + Math.PI + side * 0.9;
    b.box([1.5 + rand(i), 1.1 + rand(i + 2) * 0.5, 1.3], ["#F0A878", "#FFD08A", "#D27E68", "#C98590"][i % 4], [Math.cos(q.a) * q.R + Math.cos(a) * r, -1 + up * q.h + 0.2, Math.sin(q.a) * q.R + Math.sin(a) * r], [0, -a, 0]);
  }
};

const skyTex = () =>
  drawTexture("sky", 16, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, COLORS.skyTop);
    gr.addColorStop(0.27, "#8A4C8C");
    gr.addColorStop(0.38, COLORS.skyMid);
    gr.addColorStop(0.47, COLORS.skyLow);
    gr.addColorStop(0.53, "#FFD9A0");
    gr.addColorStop(1, "#FFD9A0");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
export const softTex = () =>
  drawTexture("soft", 256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
  });

export const Sky: React.FC<{ tint?: string }> = ({ tint = "#ffffff" }) => (
  <group>
    <mesh geometry={geo("sky", () => new THREE.SphereGeometry(110, 32, 24))}>
      <meshBasicMaterial map={skyTex()} color={tint} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
    </mesh>
    <mesh position={[100, 9, 8]} rotation={[0, -Math.PI / 2, 0]}>
      <circleGeometry args={[7.5, 40]} />
      <meshBasicMaterial color={COLORS.sun} fog={false} toneMapped={false} />
    </mesh>
    <Glow size={[70, 70]} position={[98, 9, 8]} rotation={[0, -Math.PI / 2, 0]} color="#FFB870" opacity={0.75} map={softTex()} />
  </group>
);
/** `near` = casas del lado de la cámara (se ocultan en las tomas aéreas). */
export const City: React.FC<{ near?: boolean }> = ({ near: showNear = true }) => (
  <>
    <Static id="city" make={city} />
    <group visible={showNear}>
      <Static id="near" make={near} />
    </group>
    <Static id="hills" make={hills} cast={false} />
  </>
);
