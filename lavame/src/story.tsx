import React from "react";
import * as THREE from "three";
import type { V3 } from "./constants";
import { EASE, lerp, lerp3, pop, rand, seg } from "./motion";
import { DURATION, E, L, M, T, voiceAt, W } from "./timeline";
import { Car, type CarState, DRIVER, type Face } from "./three/Car";
import { Bubbles, Confetti, Dust, Sparkle, Water, Wave } from "./three/Fx";
import { JULIAN, LUZ, Person } from "./three/People";
import { Instances } from "./three/primitives";
import type { StageProps } from "./three/Stage";
import { SPOT } from "./three/Wash";

/** Las 11 tomas. Cada una devuelve cámara, luz y lo que hay en escena para el segundo `t`. */
export type Shot = Omit<StageProps, "children"> & { nodes: React.ReactNode; brushes?: number; near?: boolean; tint?: string };

const EAST = Math.PI / 2; // mirando hacia +x (por la calle)
const blink = (t: number, seed = 0) => {
  const k = (t + seed) % 2.7;
  return k < 0.13 ? Math.sin((k / 0.13) * Math.PI) : 0;
};
const face = (t: number, f: Partial<Face> = {}): Face => {
  const o = { lid: 0.24, tilt: 0.06, gaze: [0, 0] as [number, number], open: voiceAt(t), smile: 0.4, wide: 1, ...f };
  return { ...o, lid: Math.max(o.lid, blink(t) * 0.95) };
};
const idle = (t: number) => Math.sin(t * 41) * 0.0035 + voiceAt(t) * 0.012;
const hand = (t: number, a = 1): V3 => [Math.sin(t * 1.7) * 0.022 * a + Math.sin(t * 4.1) * 0.006 * a, Math.sin(t * 2.3 + 1) * 0.018 * a, Math.sin(t * 1.3 + 2) * 0.02 * a];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** De coordenadas del carro a coordenadas del mundo. */
const onCar = (pos: V3, yaw: number, p: V3): V3 => [pos[0] + p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), pos[1] + p[1], pos[2] - p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)];
const WHEEL_L: V3 = [0.17, 1.3, 0.6];
const WHEEL_R: V3 = [-0.17, 1.3, 0.6];
const at = (car: CarState, driver: React.ReactNode, key = "car") => (
  <Car key={key} s={car}>
    {driver ? <group position={DRIVER}>{driver}</group> : null}
  </Car>
);
const base = (t: number, o: Partial<CarState> & { pos: V3; yaw: number }): CarState => ({ dirt: 1, bounce: idle(t), face: face(t), text: "LÁVAME", ...o });

/* 1 ── La camioneta se escribe LÁVAME sola */
const hook = (t: number): Shot => {
  const pos: V3 = [0, 0, 1.5];
  const back = seg(t, 1.25, 2.75);
  const write = lerp(0.34, 1, seg(t, 0, M.written, (x) => x));
  const yo = W("yo", 3);
  const nod = seg(t, yo, yo + 0.16, EASE.out) * (1 - seg(t, yo + 0.16, yo + 0.5));
  const wink = Math.max(nod, seg(t, 1.05, 1.15) * (1 - seg(t, 1.2, 1.35)));
  return {
    cam: { pos: add(lerp3([-5.55, 1.5, 1.56], [-8.1, 2.15, 3.3], back), hand(t)), target: lerp3([0, 1.34, 1.5], [0, 0.86, 1.38], back), fov: 41, roll: lerp(0.012, -0.02, back) },
    focus: [-1, 0, 1.5],
    nodes: at(
      base(t, { pos, yaw: EAST, write, wiper: t < M.written + 0.1, wave: t > M.written + 0.1 ? seg(t, yo - 0.18, yo + 0.05) * (0.8 + 0.2 * Math.sin((t - yo) * 17)) : undefined, brake: wink * 1.4, pitch: -nod * 0.035, squash: Math.sin(seg(t, 1.0, 1.7, EASE.out) * Math.PI) * 0.03 }),
      <Person look={JULIAN} bust s={{ handL: WHEEL_L, handR: WHEEL_R, headRoll: Math.sin(t * 5) * 0.1 }} />,
    ),
  };
};

/* 2 ── "Soy la camioneta de Julián" */
const soy = (t: number): Shot => {
  const k = seg(t, T.soy, T.brilla, EASE.soft);
  const jul = seg(t, W("soy", 4) - 0.12, W("soy", 4) + 0.12);
  const car = base(t, { pos: [0, 0, 1.5], yaw: EAST, face: face(t, { gaze: [lerp(-0.3, 0.45, jul), lerp(0.05, 1, jul)], lid: lerp(0.22, 0.42, jul), tilt: 0.1, smile: lerp(0.55, 0.1, jul) }) });
  return {
    cam: { pos: add(lerp3([7.9, 1.5, 3.5], [7.2, 1.35, 2.75], k), hand(t)), target: [1.2, 0.82, 1.5], fov: 42, roll: 0.02 },
    focus: [1, 0, 1.5],
    nodes: at(car, <Person look={JULIAN} bust s={{ handL: WHEEL_L, handR: [-0.3, 1.62 + Math.sin(t * 13) * 0.05, 0.5], smile: 1, open: 0.45, headRoll: Math.sin(t * 6) * 0.12, blink: blink(t, 1) }} />),
  };
};

/* 3 ── Hace tres meses: sale brillando */
const brilla = (t: number): Shot => {
  const go = seg(t, T.brilla - 0.5, M.shine + 0.08, EASE.soft);
  const z = lerp(-10.2, -4.3, go);
  const stop = t - M.shine;
  const dip = stop > 0 ? Math.sin(stop * 15) * Math.exp(-stop * 5) * 0.05 : 0;
  const proud = pop(t, M.shine);
  const car = base(t, { pos: [8, 0, z], yaw: 0, dirt: 0, text: undefined, spin: z / 0.37, pitch: dip, shine: proud, face: face(t, { smile: lerp(0.7, 1, proud), lid: lerp(0.2, 0.06, proud), gaze: [0.18, 0.1], wide: 1 + 0.07 * proud }) });
  return {
    cam: { pos: add(lerp3([9.6, 0.9, 3.3], [9.15, 1.05, 2.7], seg(t, T.brilla, T.quince, EASE.soft)), hand(t)), target: [8, 1.42, -4.4], fov: 52, roll: -0.02 },
    focus: [8, 0, -4],
    indoor: true,
    nodes: (
      <>
        {at(car, <Person look={JULIAN} bust s={{ handL: WHEEL_L, handR: WHEEL_R, smile: 1, open: 0.5 }} />)}
        <Person look={LUZ} pos={[6.35, 0.06, -5.5]} yaw={0.42} s={{ handL: [0.46, 1.72 + Math.sin(t * 12) * 0.05, 0.12], handR: [-0.34, 0.95, 0.24], smile: 1, open: 0.5, headRoll: Math.sin(t * 6) * 0.08, blink: blink(t, 0.6) }} />
        <Bubbles t={t} center={[8, 0.2, -4.6]} spread={[5, 4.4, 4]} n={26} />
        {([[7.15, 1.3, -2.5, 0, 0.38], [8.92, 1.2, -2.3, 0.12, 0.3], [8.7, 2.02, -3.9, 0.2, 0.44], [7.35, 1.97, -3.9, 0.32, 0.34], [8.0, 1.14, -2.2, 0.42, 0.24], [8.95, 1.6, -3.4, 0.54, 0.3]] as number[][]).map(([x, y, zz, d, s], i) => (
          <Sparkle key={i} p={[x, y, zz]} t={t} at={M.shine + d} size={s} />
        ))}
      </>
    ),
  };
};

/* 4 ── "En quince días volvemos" */
const quince = (t: number): Shot => {
  const says = t > W("quince", 3) - 0.05;
  const thumb = pop(t, W("quince", 3) - 0.1);
  const out = pop(t, T.quince + 0.02);
  const car = base(t, { pos: [8, 0, -4.3], yaw: 0, dirt: 0, text: undefined, windowDown: true, shine: 0.6 });
  const mouth = says && t < E("quince") + 0.05 ? voiceAt(t) : 0.12;
  // Se asoma doblándose desde la cintura, que se queda dentro del carro: el torso nunca atraviesa la puerta.
  const lean = 0.1 + 0.36 * out;
  const dx = 0.02 + 0.06 * out;
  const waist = 0.76;
  const up = 0.12;
  const turn = 0.42;
  const hand0 = lerp3([0.93, 1.13, -0.12], [1.17, 1.3, -0.34], thumb); // en medidas del carro
  const reach = new THREE.Vector3(hand0[0] - DRIVER[0] - dx, hand0[1] - DRIVER[1] - up - waist, hand0[2] - DRIVER[2]).applyAxisAngle(new THREE.Vector3(0, 0, 1), lean).applyAxisAngle(new THREE.Vector3(0, 1, 0), -turn);
  return {
    cam: { pos: add(lerp3([11.75, 1.78, -2.1], [11.2, 1.68, -2.45], seg(t, T.quince, T.dias, EASE.soft)), hand(t)), target: [8.87, 1.42, -4.52], fov: 38, roll: 0.03 },
    focus: [8.5, 0, -4],
    indoor: true,
    nodes: (
      <>
        {at(
          car,
          <group position={[dx, up + waist, 0]} rotation={[0, 0, -lean]}>
            <Person look={JULIAN} bust pos={[0, -waist, 0]} yaw={turn} s={{ handL: [reach.x, reach.y + waist, reach.z], handR: [-0.3, 0.98, 0.3], thumb: thumb > 0.1 ? "L" : undefined, smile: 1, open: mouth, headYaw: 0.42, headRoll: 0.26 * out + Math.sin(t * 7) * 0.05 * (says ? 1 : 0.3), brow: 0.6, blink: blink(t, 2.2) }} />
          </group>,
        )}
        <Bubbles t={t} center={[8.6, 0.3, -5.4]} spread={[5, 4, 2.4]} n={16} />
      </>
    ),
  };
};

/* 5 ── Pasan 90 días: se empolva esperando */
export const daysAt = (t: number) => Math.max(1, Math.round(seg(t, T.dias + 0.12, M.counterEnd, (x) => x) * 90));
const dias = (t: number): Shot => {
  const k = seg(t, T.dias + 0.12, M.counterEnd, (x) => x);
  const sunK = 0.5 + 0.5 * Math.cos(k * Math.PI * 2 * 3); // 3 meses = 3 amaneceres
  const dead = seg(t, M.counterEnd - 0.2, M.deadpan - 0.02);
  const push = seg(t, M.counterEnd - 0.1, M.deadpan + 0.9);
  const x0 = -10;
  const look = k < 1 ? Math.sin(k * 22) * 0.9 * (1 - k * 0.5) : -0.35;
  const cn = seg(t, W("comono", 1) - 0.05, W("comono", 1) + 0.15);
  const car = base(t, {
    pos: [x0, 0, 1.5],
    yaw: EAST,
    dirt: seg(k, 0.06, 1, EASE.soft),
    text: undefined,
    bounce: voiceAt(t) * 0.012,
    face: face(t, { lid: lerp(lerp(0.1, 0.42, k), 0.49 + cn * 0.05, dead), tilt: lerp(0, -0.05, dead), smile: lerp(0.95, -0.35, seg(k, 0.1, 1, EASE.soft)), gaze: [lerp(look, -0.42, dead), lerp(0.2, 0.0, dead)] }),
    roll: -dead * 0.015 - cn * 0.02,
  });
  return {
    cam: { pos: add(lerp3([x0 + 7.9, 1.6, 4.5], [x0 + 5.9, 1.15, 2.7], push), hand(t, 0.6)), target: lerp3([x0 + 0.9, 1.2, 1.4], [x0 + 1.6, 0.72, 1.5], push), fov: 42, roll: 0.02 },
    focus: [x0, 0, 1.5],
    sunK: lerp(0.12, 1, sunK),
    tint: `#${new THREE.Color("#ffffff").lerp(new THREE.Color("#3a4a8a"), 1 - sunK).getHexString()}`,
    sun: [lerp(-7, 7, (k * 3) % 1), 8, 7],
    nodes: (
      <>
        {at(car, null)}
        <Instances
          id="leaf"
          geometry={() => new THREE.CircleGeometry(1, 6)}
          max={26}
          mat={{ color: "#ffffff", rough: 0.9 }}
          items={Array.from({ length: 24 }, (_, i) => {
            const land = 0.12 + (i / 24) * 0.8;
            const f = seg(k, land - 0.16, land, (x) => x);
            const top = i % 3;
            const e: V3 = top === 0 ? [x0 + lerp(-1.4, 0.2, rand(i)), 1.97, 1.5 + lerp(-0.6, 0.6, rand(i + 5))] : top === 1 ? [x0 + lerp(1.1, 1.6, rand(i)), 1.125, 1.5 + lerp(-0.65, 0.65, rand(i + 5))] : [x0 + lerp(-1, 4, rand(i)), 0.02, 1.5 + lerp(0.9, 2.2, rand(i + 5))];
            return { p: [e[0] + (1 - f) * 1.2, e[1] + (1 - f) * 2.6, e[2] + Math.sin(f * 9 + i) * 0.3 * (1 - f)] as V3, s: f <= 0 ? 0 : ([0.1, 0.065, 0.1] as V3), r: [-Math.PI / 2 + (1 - f) * 5, 0, i + (1 - f) * 6] as V3, c: ["#D9822B", "#B5542B", "#E0B040"][i % 3] };
          })}
        />
        <Dust puffs={Array.from({ length: 10 }, (_, i) => ({ p: [x0 + lerp(-2.2, 3, rand(i)), 0.3, 1.5 + lerp(-1, 1.6, rand(i + 9))] as V3, age: t - T.dias - 0.15 - i * 0.17, life: 0.9, size: 1.5, id: i }))} />
      </>
    ),
  };
};

/* 6 ── Por dentro: Julián feliz de la vida, LÁVAME al revés atrás */
const olvido = (t: number): Shot => {
  const x = -46 + (t - T.olvido) * 8.5;
  const pos: V3 = [x, 0, 1.5];
  const oops = seg(t, L("olvido") - 0.05, L("olvido") + 0.22);
  const car = base(t, { pos, yaw: EAST, spin: x / 0.37, cabin: true, bounce: Math.sin(t * 9) * 0.012, steer: Math.sin(t * 2.1) * 0.07 });
  const beat = Math.sin(t * 11);
  const cam = lerp3([0.08, 1.47, 1.74], [0.14, 1.47, 1.5], seg(t, T.olvido, T.cerca, EASE.soft));
  return {
    cam: { pos: onCar(pos, EAST, cam), target: onCar(pos, EAST, [0.2, 1.33, -1.0]), fov: 49, roll: Math.sin(t * 2.1) * 0.012 },
    focus: [x, 0, 1.5],
    cabinLight: onCar(pos, EAST, [-0.1, 1.62, 0.75]),
    nodes: at(
      car,
      <Person
        look={JULIAN}
        bust
        s={{
          handL: WHEEL_L,
          handR: lerp3([-0.19, 1.3 + Math.max(0, beat) * 0.05, 0.6], [-0.25, 1.72 + Math.sin(t * 16) * 0.02, 0.06], oops),
          smile: lerp(1, 0.25, oops),
          open: lerp(0.35 + 0.35 * beat, 0.1, oops),
          headRoll: lerp(beat * 0.14, -0.16, oops),
          headYaw: lerp(0.05, -0.16, oops),
          brow: lerp(0.3, 1.4, oops),
          gaze: [lerp(0, 0.8, oops), lerp(0, 1, oops)],
          blink: blink(t, 0.9),
        }}
      />,
    ),
  };
};

/* 7 ── Pasan cerca: la onda del lavadero los alcanza */
const cerca = (t: number): Shot => {
  const k = seg(t, T.cerca, T.aviso + 0.1, (x) => x);
  const x = lerp(-5.6, 0.2, k);
  const hit = pop(t, M.ring);
  const jump = Math.sin(Math.min(1, Math.max(0, (t - M.ring) / 0.36)) * Math.PI) * 0.16;
  const r = Math.max(0, (t - (M.ring - 0.85)) * 11.5);
  return {
    cam: { pos: add(lerp3([-16.6, 8.4, 6.6], [-14.4, 7.4, 5.8], k), hand(t, 0.8)), target: lerp3([0.2, -0.6, -1.5], [1.2, -0.6, -1.2], k), fov: 47, roll: -0.03 },
    focus: [0, 0, -1],
    near: false,
    nodes: (
      <>
        {at(base(t, { pos: [x, jump, 1.5], yaw: EAST, spin: x / 0.37, brake: hit * 0.8 }), null)}
        <Wave center={[8, 0.13, -5]} r={r} on={seg(t, M.ring - 0.85, M.ring - 0.6)} />
        <Bubbles t={t} center={[8, 3.5, -5]} spread={[8, 4, 3]} n={14} />
      </>
    ),
  };
};

/* 8 ── El aviso: ella lo ve primero */
const aviso = (t: number): Shot => {
  const x = 0.6;
  const wow = pop(t, M.notif);
  const read = seg(t, L("falta"), E("falta"), (v) => v);
  const hop = Math.abs(Math.sin(Math.max(0, t - M.un) * 11)) * 0.06 * (t > M.un ? 1 : 0);
  return {
    cam: { pos: add([x + 6.9, 1.9, 2.35], hand(t, 0.6)), target: [x + 1.2, 1.88, 1.5], fov: 41 },
    focus: [x, 0, 1.5],
    dim: seg(t, T.aviso, T.aviso + 0.25) * 0.4,
    nodes: at(
      base(t, { pos: [x, 0, 1.5], yaw: EAST, bounce: idle(t) + hop, face: face(t, { lid: lerp(0.3, 0.02, wow), wide: 1 + 0.12 * wow, tilt: lerp(0, 0.12, wow), gaze: [lerp(-0.35, 0.35, read) * (t > L("falta") ? 1 : 0), lerp(0.2, 1, wow)], smile: lerp(0.1, 0.9, wow) }) }),
      <Person look={JULIAN} bust s={{ handL: WHEEL_L, handR: [-0.12, 1.32, 0.4], headPitch: 0.35, smile: 0.9 }} />,
    ),
  };
};

/* 9 ── ¡Y dio la vuelta! */
const PATH = new THREE.CatmullRomCurve3([[9.4, 1.5], [12.2, 1.6], [15.2, 1.5], [17.4, -0.2], [15.4, -1.9], [11.6, -2.1], [9.0, -3.2], [8.05, -5.6], [8, -8.3]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
const vuelta = (t: number): Shot => {
  const u = seg(t, T.vuelta - 0.1, T.lavado + 0.12, (x) => lerp(x, EASE.soft(x), 0.35));
  const p = PATH.getPointAt(Math.min(0.999, u));
  const d = PATH.getTangentAt(Math.min(0.999, u));
  const d2 = PATH.getTangentAt(Math.min(0.999, u + 0.03));
  const yaw = Math.atan2(d.x, d.z);
  let turn = Math.atan2(d2.x, d2.z) - yaw;
  if (turn > Math.PI) turn -= Math.PI * 2;
  if (turn < -Math.PI) turn += Math.PI * 2;
  const drift = turn * 0.95;
  const pos: V3 = [p.x, 0, p.z];
  const dist = u * PATH.getLength();
  const puffs = Array.from({ length: 26 }, (_, i) => {
    const uu = 0.2 + (i / 26) * 0.46;
    const q = PATH.getPointAt(uu);
    const tt = T.vuelta - 0.1 + uu * (T.lavado + 0.22 - T.vuelta);
    return { p: [q.x, 0.05, q.z] as V3, age: t - tt - 0.12, life: 0.9, size: 1.35, id: i };
  });
  const tgt = lerp3([p.x, 0.95, p.z], [11, 1, -1], 0.08);
  return {
    cam: { pos: add(lerp3([5.6, 1.5, -0.4], [4.9, 1.75, -1.2], seg(u, 0.4, 1)), hand(t, 1.6)), target: tgt, fov: lerp(40, 52, seg(u, 0.45, 0.8)), roll: turn * 0.12 },
    focus: [12, 0, -1],
    nodes: (
      <>
        {at(
          base(t, { pos, yaw: yaw + drift, spin: dist / 0.37, steer: -turn * 1.6, roll: turn * 0.34, bounce: Math.abs(turn) * 0.08 + idle(t), brake: u < 0.3 ? 1 : 0, face: face(t, { smile: 1, lid: 0.06, wide: 1.06, tilt: 0.12, gaze: [0, 0.1], open: Math.max(0.35, voiceAt(t)) }) }),
          <Person look={JULIAN} bust s={{ handL: WHEEL_L, handR: WHEEL_R, smile: 1, open: 0.8, headRoll: -turn * 0.5 }} />,
        )}
        <Dust puffs={puffs} />
      </>
    ),
  };
};

/* 10 ── El lavado, el sello y el premio */
const lavado = (t: number): Shot => {
  const foamIn = seg(t, T.lavado - 0.25, T.lavado + 0.85, EASE.soft);
  const rinse = seg(t, M.rinse - 0.25, M.rinse + 0.85, EASE.soft);
  const party = pop(t, M.premio);
  const cele = seg(t, M.premio - 0.35, M.premio + 0.35);
  const hop = t > M.premio ? Math.abs(Math.sin((t - M.premio) * 9)) * 0.09 * Math.exp(-(t - M.premio) * 0.8) : 0;
  const enjoy = foamIn * (1 - rinse);
  const orbit = seg(t, T.lavado - 0.2, M.premio, (x) => lerp(x, EASE.soft(x), 0.5));
  const punch = t > M.stamp ? Math.exp(-(t - M.stamp) * 7) : 0;
  return {
    cam: { pos: add(lerp3([lerp(9.9, 7.0, orbit), 1.5, -1.75 + Math.abs(orbit - 0.5) * 0.35], [8.14, 1.5, 0.5], cele), hand(t, 0.7)), target: lerp3([8, 1.12, -7.6], [7.78, 1.32, -7.6], cele), fov: 50 - punch * 3.2, roll: lerp(-0.025, 0.012, cele) },
    focus: [8, 0, -7],
    indoor: true,
    brushes: seg(t, T.lavado - 0.3, T.lavado + 0.3) * (1 - seg(t, M.rinse - 0.25, M.rinse + 0.35)),
    nodes: (
      <>
        {at(
          base(t, {
            pos: [SPOT[0], hop, SPOT[2]],
            yaw: 0,
            dirt: 1 - seg(t, T.lavado + 0.15, M.stamp + 0.2),
            text: undefined,
            foam: foamIn * (1 - rinse),
            drip: rinse,
            shine: rinse,
            roll: Math.sin(t * 15) * 0.012 * enjoy,
            face: face(t, { lid: lerp(0.2, 0.62, enjoy * (t < M.stamp ? 1 : 0.2)), smile: 1, tilt: 0.1, gaze: [t > M.stamp - 0.2 && t < M.premio ? 0.1 : 0, t > M.stamp - 0.25 ? 0.9 * (1 - seg(t, M.tu - 0.1, M.tu + 0.1)) : 0], wide: 1 + 0.08 * party }),
          }),
          <Person look={JULIAN} bust s={{ handL: lerp3(WHEEL_L, [0.3, 1.66, 0.3], cele), handR: lerp3(WHEEL_R, [-0.3, 1.66, 0.3], cele), smile: 1, open: 0.6 }} />,
        )}
        <Water t={t} on={seg(t, M.rinse - 0.3, M.rinse) * (1 - seg(t, M.premio - 0.4, M.premio - 0.1))} center={[SPOT[0], 0.2, SPOT[2] + 0.8]} />
        <Bubbles t={t} center={[8, 0.3, -6.4]} spread={[4.4, 3.8, 3]} n={24} />
        {t > M.premio - 0.4 ? (
          <Person look={LUZ} pos={[lerp(5.2, 6.8, pop(t, M.premio - 0.35, false)), 0.06 + hop * 1.6, -5.75]} yaw={0.35} s={{ handL: [0.34, 1.86, 0.1], handR: [-0.34, 1.86, 0.1], smile: 1, open: 0.8, headRoll: Math.sin(t * 9) * 0.1 }} />
        ) : null}
        <Confetti t={t} at={M.premio} origin={[8, 1.6, -5.9]} n={130} />
        {[0, 1, 2, 3].map((i) => (
          <Sparkle key={i} p={[[7.05, 1.4, -6.4], [9.0, 1.32, -6.4], [8.5, 2.0, -7.4], [7.15, 0.5, -6.1]][i] as V3} t={t} at={M.rinse + 0.75 + i * 0.13} size={0.27} />
        ))}
      </>
    ),
  };
};

/* 11 ── Llamado a la acción + la fila de carros suplicando */
const QUEUE: { x: number; z: number; color: string; text: string; yaw: number }[] = [
  { x: 1.7, z: -1.15, color: "#F2B632", text: "YO TAMBIÉN", yaw: 0.1 },
  { x: -2.7, z: 1.9, color: "#E8604A", text: "AYUDA", yaw: 0.02 },
  { x: -6.3, z: 0.0, color: "#6E8FD6", text: "LÁVAME", yaw: 0.05 },
];
const cta = (t: number): Shot => {
  const crane = seg(t, M.queue - 0.15, M.queue + 1.25);
  const plead = seg(t, M.queue + 0.1, M.queue + 0.6);
  const ask = seg(t, L("tienes") - 0.1, L("tienes") + 0.2) * (1 - seg(t, E("tienes"), E("tienes") + 0.25));
  const down = seg(t, M.type - 0.1, M.type + 0.15) * (1 - plead);
  const puppy = (o: number): Partial<Face> => ({ lid: 0.05, tilt: 0.34 * plead, wide: 1 + 0.12 * plead, gaze: [-0.12, 0.35 + Math.sin(t * 3 + o) * 0.08], smile: -0.55 });
  const wink = seg(t, M.honk + 0.56, M.honk + 0.64) * (1 - seg(t, M.honk + 0.92, M.honk + 1.02));
  const honk = (i: number) => {
    const s = t - M.honk - [0, 0.16, 0.3][i];
    return s > 0 && s < 0.3 ? Math.sin((s / 0.3) * Math.PI) : 0;
  };
  const hero = base(t, {
    pos: [7, 0, 1.5],
    yaw: EAST,
    dirt: 0,
    text: undefined,
    shine: 0.8,
    roll: ask * 0.03,
    face: face(t, { lid: lerp(0.16, 0.06, plead), tilt: lerp(0.08 - ask * 0.12, 0.3, plead), smile: lerp(0.85, 0.3, plead) + wink * 0.6, gaze: [-0.12, lerp(0, -0.75, down) + plead * 0.3], wide: 1 + 0.1 * plead, wink }),
    bounce: idle(t) + Math.sin(wink * Math.PI * 0.5) * 0.05,
  });
  return {
    cam: { pos: add(lerp3([14.7, 1.4, 2.5], [18.4, 5.5, 2.9], crane), hand(t, 0.7)), target: lerp3([8, 0.52, 1.5], [5.5, -0.02, 1.0], crane), fov: lerp(41, 42, crane), roll: lerp(0.02, 0, crane) },
    focus: [5, 0, 1],
    nodes: (
      <>
        {at(hero, <Person look={JULIAN} bust s={{ handL: WHEEL_L, handR: WHEEL_R, smile: 1, open: 0.3, blink: blink(t, 1.4) }} />, "hero")}
        {QUEUE.map((q, i) => {
          const a = seg(t, M.queue - 0.75 + i * 0.16, M.queue + 0.45 + i * 0.16, EASE.out);
          const x = lerp(q.x - 24, q.x, a);
          return a > 0 ? at({ pos: [x, 0, q.z], yaw: EAST + q.yaw, dirt: 1, color: q.color, frontText: q.text, spin: x / 0.37, bounce: Math.sin(t * 41 + i) * 0.003 + honk(i) * 0.14, squash: -honk(i) * 0.05, face: { ...face(t + i * 0.7, puppy(i)), open: honk(i) } }, null, q.text) : null;
        })}
        {[0, 1, 2].map((i) => (
          <Sparkle key={i} p={[[9.1, 1.15, 0.9], [8.9, 0.75, 2.2], [7.6, 1.95, 1.6]][i] as V3} t={t} at={T.cta + 0.35 + i * 0.18} size={0.26} />
        ))}
      </>
    ),
  };
};

export const shotAt = (t: number): Shot =>
  t < T.soy ? hook(t) : t < T.brilla ? soy(t) : t < T.quince ? brilla(t) : t < T.dias ? quince(t) : t < T.olvido ? dias(t) : t < T.cerca ? olvido(t) : t < T.aviso ? cerca(t) : t < T.vuelta ? aviso(t) : t < T.lavado ? vuelta(t) : t < T.cta ? lavado(t) : cta(Math.min(t, DURATION));
