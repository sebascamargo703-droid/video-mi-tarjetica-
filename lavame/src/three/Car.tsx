import React from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COLORS, TEXTS, type V3 } from "../constants";
import { lerp, rand } from "../motion";
import { written } from "./handwriting";
import { Mouth } from "./Mouth";
import { Ball, Beam, Box, Cyl, drawTexture, geo, Instances, type Inst, Mat, useLiveTexture, useTextTexture } from "./primitives";

/**
 * La camioneta: protagonista y narradora. El frente mira hacia +z.
 * Los faros son los ojos (con párpado), la boca se mueve con la voz y el polvo del vidrio
 * trasero es una textura viva donde se escribe.
 */
export type Face = { lid: number; tilt: number; gaze: [number, number]; open: number; smile: number; wide?: number; wink?: number };
export type CarState = {
  pos: V3;
  yaw: number;
  pitch?: number;
  roll?: number;
  bounce?: number;
  squash?: number;
  spin?: number; // giro de las ruedas (rad)
  steer?: number;
  dirt: number;
  foam?: number;
  drip?: number;
  text?: string;
  write?: number;
  frontText?: string; // letrero en el parabrisas sucio (los otros carros)
  wiper?: boolean; // la escobilla escribe
  wave?: number; // la escobilla saluda (segundo actual)
  windowDown?: boolean; // ventana del conductor abajo
  cabin?: boolean; // toma desde adentro: sin parabrisas ni silla del copiloto
  brake?: number;
  face: Face;
  color?: string;
  shine?: number;
};

/* medidas */
const W = 1.72;
const BELT = 1.06;
const ROOF = 1.86;
const wb = 0.82;
const wr = 0.7;
const zFB = 1.0;
const zFR = 0.42;
const zRB = -1.86;
const zRR = -1.66;
const zMid = -0.62;
export const DRIVER: V3 = [0.36, -0.13, -0.35];

/* ── carrocería ── */
const bodyGeo = () =>
  geo("carBody", () => {
    const s = new THREE.Shape();
    const y0 = 0.34;
    const R = 0.46;
    s.moveTo(-1.8, y0);
    s.lineTo(-1.15 - R, y0);
    s.absarc(-1.15, y0, R, Math.PI, 0, true);
    s.lineTo(1.2 - R, y0);
    s.absarc(1.2, y0, R, Math.PI, 0, true);
    s.lineTo(1.84, y0);
    s.quadraticCurveTo(1.96, y0 + 0.02, 1.97, 0.5);
    s.lineTo(1.97, 0.86);
    s.quadraticCurveTo(1.95, 1.05, 1.74, 1.07);
    s.lineTo(1.0, 1.1);
    s.lineTo(-1.82, 1.1);
    s.quadraticCurveTo(-1.96, 1.09, -1.96, 0.94);
    s.lineTo(-1.95, 0.5);
    s.quadraticCurveTo(-1.95, y0, -1.8, y0);
    const b = 0.09;
    const g = new THREE.ExtrudeGeometry(s, { depth: W - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 14 });
    g.rotateY(-Math.PI / 2);
    g.translate(W / 2 - b, 0, 0);
    // UV por posición para el polvo
    const p = g.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) uv.set([(p.getZ(i) + p.getX(i) * 0.6) * 0.3, p.getY(i) * 0.5 + p.getX(i) * 0.12], i * 2);
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return toCreasedNormals(g, 0.7);
  });

/** Vidrio: cuadrilátero entre 4 esquinas (abajo-izq, abajo-der, arriba-izq, arriba-der) con UV. */
const quad = (key: string, bl: V3, br: V3, tl: V3, tr: V3, out: V3) =>
  geo(key, () => {
    const nx = 10;
    const ny = 5;
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const u = i / nx;
        const v = j / ny;
        const c = [0, 1, 2].map((k) => lerp(lerp(bl[k], br[k], u), lerp(tl[k], tr[k], u), v));
        const bulge = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.035;
        pos.push(c[0] + out[0] * bulge, c[1] + out[1] * bulge, c[2] + out[2] * bulge);
        uv.push(u, v);
      }
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
const REAR: [V3, V3, V3, V3] = [[wb, BELT, zRB], [-wb, BELT, zRB], [wr, ROOF, zRR], [-wr, ROOF, zRR]];
const glassRear = () => quad("gRear", ...REAR, [0, 0, -1]);
const glassFront = () => quad("gFront", [-wb, BELT, zFB], [wb, BELT, zFB], [-wr, ROOF, zFR], [wr, ROOF, zFR], [0, 0, 1]);
const sideGlass = (s: number, a: number, b: number, ar: number, br2: number, k: string) =>
  s > 0 ? quad(`g${k}L`, [wb, BELT, b], [wb, BELT, a], [wr, ROOF, br2], [wr, ROOF, ar], [1, 0, 0]) : quad(`g${k}R`, [-wb, BELT, a], [-wb, BELT, b], [-wr, ROOF, ar], [-wr, ROOF, br2], [-1, 0, 0]);

/** Punto del vidrio trasero (u: izq→der visto desde atrás, v: abajo→arriba), un poco por fuera. */
export const rearPoint = (u: number, v: number, off = 0.05): V3 => {
  const [bl, br, tl, tr] = REAR;
  const c = [0, 1, 2].map((k) => lerp(lerp(bl[k], br[k], u), lerp(tl[k], tr[k], u), v)) as V3;
  return [c[0], c[1], c[2] - off - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.035];
};

/* ── polvo ── */
const dustDraw = (g: CanvasRenderingContext2D, w: number, h: number, seed: number, base: string, n: number) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const x = rand(i + seed) * w;
    const y = rand(i * 1.7 + seed + 50) * h;
    const r = (0.02 + rand(i * 2.3 + seed) ** 2 * 0.13) * w;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const dark = rand(i * 3.1 + seed) > 0.5;
    gr.addColorStop(0, dark ? "rgba(92,70,46,0.34)" : "rgba(222,196,152,0.32)");
    gr.addColorStop(1, "rgba(120,95,65,0)");
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < n * 5; i++) {
    g.fillStyle = rand(i + seed * 3) > 0.5 ? "rgba(70,52,34,0.28)" : "rgba(236,214,176,0.3)";
    g.fillRect(rand(i * 1.3 + seed) * w, rand(i * 2.9 + seed) * h, 2 + rand(i) * 3, 2 + rand(i + 9) * 3);
  }
};
const bodyDust = () => {
  const t = drawTexture("bodyDust", 512, 512, (g, w, h) => {
    dustDraw(g, w, h, 7, "rgba(169,138,99,0.86)", 70);
    // escurridos
    for (let i = 0; i < 26; i++) {
      const x = rand(i + 400) * w;
      g.fillStyle = "rgba(84,63,42,0.2)";
      g.fillRect(x, rand(i + 420) * h * 0.6, 3 + rand(i) * 7, h * (0.15 + rand(i + 440) * 0.4));
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const DustMat: React.FC<{ k: number }> = ({ k }) => <meshStandardMaterial map={bodyDust()} transparent opacity={k} roughness={1} metalness={0} envMapIntensity={0.3} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} depthWrite={false} />;

const TXT_W = 1024;
const TXT_H = 560;
const textBox = (text: string, width: number) => {
  const maxW = TXT_W * 0.84;
  const sx = Math.min(maxW / width, 230);
  const sy = Math.min(sx * 1.42, TXT_H * 0.52);
  return { sx, sy, x: (TXT_W - width * sx) / 2, y: (TXT_H - sy) / 2 + (/[ÁÉ]/.test(text) ? sy * 0.12 : 0) };
};

const DustyGlass: React.FC<{ dirt: number; text: string; write: number; front?: boolean; backlit?: boolean }> = ({ dirt, text, write, front = false, backlit = false }) => {
  const g3 = front ? glassFront() : glassRear();
  const tex = useLiveTexture(
    TXT_W,
    TXT_H,
    (g, w, h) => {
      if (dirt <= 0.01) return;
      dustDraw(g, w, h, 21, "rgba(178,148,108,0.97)", 90);
      if (text && write > 0) {
        const { strokes, width } = written(text, write);
        const b = textBox(text, width);
        const path = (grow: number, style: string) => {
          g.lineWidth = b.sx * 0.17 + grow;
          g.lineCap = g.lineJoin = "round";
          g.strokeStyle = style;
          for (const s of strokes) {
            g.beginPath();
            s.forEach(([x, y], i) => (i ? g.lineTo(b.x + x * b.sx, b.y + y * b.sy) : g.moveTo(b.x + x * b.sx, b.y + y * b.sy)));
            g.stroke();
          }
        };
        path(12, "rgba(222,198,158,0.75)"); // borde de polvo amontonado
        g.globalCompositeOperation = "destination-out";
        path(0, "rgba(0,0,0,0.97)");
        g.globalCompositeOperation = "source-over";
      }
    },
    `${dirt > 0.01}|${text}|${write.toFixed(4)}`,
  );
  return (
    <>
      <mesh geometry={g3} renderOrder={1}>
        <meshStandardMaterial color={COLORS.glass} roughness={0.06} metalness={0.3} transparent opacity={lerp(0.62, 0.9, Math.min(1, dirt * 1.4))} side={THREE.DoubleSide} />
      </mesh>
      {dirt > 0.01 ? (
        <mesh geometry={g3} position={[0, 0, front || backlit ? 0.012 : -0.006]} renderOrder={2} receiveShadow>
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFB866" emissiveIntensity={backlit ? 1.05 : 0} transparent opacity={Math.min(1, dirt * 1.15)} roughness={1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ) : null}
    </>
  );
};

/** Escobilla trasera: su punta sigue el trazo (así "lo escribió ella"). */
const RearWiper: React.FC<{ text: string; write: number; active: boolean; wave?: number }> = ({ text, write, active, wave }) => {
  const base: V3 = [0, BELT + 0.02, zRB - 0.07];
  let tip: V3 = rearPoint(0.16, 0.05, 0.05);
  if (active) {
    const { tip: t, width, down } = written(text, write);
    const b = textBox(text, width);
    tip = rearPoint((b.x + t[0] * b.sx) / TXT_W, 1 - (b.y + t[1] * b.sy) / TXT_H, down ? 0.03 : 0.09);
  }
  if (wave !== undefined) {
    // 0 = estacionada abajo, 1 = arriba saludando por fuera del vidrio
    const a = lerp(Math.PI * 0.97, Math.PI * 0.3, wave);
    tip = [base[0] - Math.cos(a) * 0.7, base[1] + 0.03 + Math.sin(a) * 0.7, base[2] - 0.05 - wave * 0.12 + Math.sin(a) * 0.1];
  }
  const elbow: V3 = [lerp(base[0], tip[0], 0.55), lerp(base[1], tip[1], 0.5), lerp(base[2], tip[2], 0.5) - 0.07];
  return (
    <group>
      <Ball r={0.055} position={base} color="#17181d" rough={0.4} />
      <Beam a={base} b={elbow} r={0.024} color="#17181d" rough={0.4} />
      <Beam a={elbow} b={tip} r={0.02} color="#17181d" rough={0.4} />
      <Ball r={0.045} position={tip} color="#2a2c34" rough={0.5} />
    </group>
  );
};

const Eye: React.FC<{ side: number; face: Face; color: string; dirt: number }> = ({ side, face, color, dirt }) => {
  const r = 0.225 * (face.wide ?? 1);
  const lid = lerp(-1.25, 1.2, Math.max(0, Math.min(1, side > 0 ? Math.max(face.lid, (face.wink ?? 0) * 0.96) : face.lid)));
  const gx = face.gaze[0] * 0.085;
  const gy = face.gaze[1] * 0.075;
  const lidColor = `#${new THREE.Color(color).lerp(new THREE.Color(COLORS.dust), dirt * 0.75).getHexString()}`;
  return (
    <group position={[side * 0.53, 0.83, 1.95]}>
      <Cyl r={r * 1.19} h={0.07} seg={64} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.01]} color="#20232B" rough={0.4} metal={0.4} />
      <group scale={[1, 1, 0.52]}>
        <Ball r={r} seg={44} color="#FFFFFF" rough={0.18} emissive="#FFF4DC" glow={0.28} />
        <group rotation={[-gy * 4.2, gx * 4.2, 0]}>
          <Ball r={r * 0.56} seg={48} position={[0, 0, r * 0.65]} scale={[1, 1, 0.75]} color="#5A3215" rough={0.2} />
          <Ball r={r * 0.36} seg={36} position={[0, 0, r * 0.83]} scale={[1, 1, 0.7]} color="#0A0708" rough={0.08} />
          <Ball r={r * 0.115} seg={16} position={[-r * 0.17, r * 0.2, r * 0.99]} color="#FFFFFF" emissive="#FFFFFF" glow={1.4} cast={false} />
        </group>
        <group rotation={[0, 0, side * face.tilt]}>
          <group rotation={[lid, 0, 0]}>
            <mesh geometry={geo(`lid${r}`, () => new THREE.SphereGeometry(r * 1.16, 44, 16, 0, Math.PI * 2, 0, Math.PI / 2))} castShadow>
              <meshStandardMaterial color={lidColor} roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

const Plate: React.FC = () => {
  const tex = useTextTexture(384, 176, (g, w, h) => {
    g.fillStyle = "#F7C927";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#1a1a1a";
    g.lineWidth = 8;
    g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = "#1a1a1a";
    g.font = "800 92px Inter";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(TEXTS.plate, w / 2, h / 2 + 6);
  });
  return tex ? (
    <mesh rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[0.46, 0.21]} />
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  ) : null;
};

/* ── espuma pegada al carro ── */
const FOAM_N = 230;
const foamPts: { p: V3; r: number; d: number }[] = Array.from({ length: FOAM_N }, (_, i) => {
  const a = rand(i + 1);
  const u = rand(i + 301);
  const v = rand(i + 601);
  const r = 0.085 + rand(i + 901) * 0.12;
  let p: V3;
  if (i % 6 < 2) p = [lerp(-0.62, 0.62, u), ROOF + 0.07, lerp(-1.6, 0.35, v)];
  else if (i % 6 === 2) p = [lerp(-0.72, 0.72, u), 1.12, lerp(1.0, 1.72, v)];
  else if (i % 6 < 5) p = [(a > 0.5 ? 1 : -1) * 0.86, lerp(0.55, 1.08, u), lerp(-1.8, 1.7, v)];
  else p = [lerp(-0.7, 0.7, u), lerp(0.98, 1.1, v), 1.86];
  return { p, r, d: rand(i + 77) };
});
export const FoamOnCar: React.FC<{ foam: number; drip: number }> = ({ foam, drip }) => {
  const items: Inst[] = [];
  for (const f of foamPts) {
    const k = Math.max(0, Math.min(1, foam * 1.7 - f.d * 0.7));
    if (k <= 0.02) continue;
    items.push({ p: [f.p[0], f.p[1] - drip * (0.3 + f.d) * 0.9, f.p[2]], s: f.r * k });
  }
  return <Instances id="foam" geometry={() => new THREE.IcosahedronGeometry(1, 2)} items={items} max={FOAM_N} mat={{ color: "#FFFFFF", rough: 0.35, emissive: "#CFEFFF", glow: 0.22 }} cast />;
};

export const Car: React.FC<{ s: CarState; children?: React.ReactNode; detail?: boolean }> = ({ s, children, detail = true }) => {
  const color = s.color ?? COLORS.car;
  const dirt = s.dirt;
  const body = <meshStandardMaterial color={color} roughness={lerp(0.2, 0.75, dirt)} metalness={0.12} envMapIntensity={lerp(1.5 + (s.shine ?? 0) * 1.4, 0.4, dirt)} />;
  const trim = { color: "#20232B", rough: 0.55 } as const;
  const sq = s.squash ?? 0;
  const brake = s.brake ?? 0;
  const dusty = `#${new THREE.Color(color).lerp(new THREE.Color(COLORS.dust), dirt * 0.8).getHexString()}`;
  const pill = { color: dusty, rough: lerp(0.22, 0.8, dirt), metal: 0.1 };
  const dustKey = dirt > 0.01;
  return (
    <group position={s.pos} rotation={[0, s.yaw, 0]}>
      {/* ruedas */}
      {([[-1, -1.15], [1, -1.15], [-1, 1.2], [1, 1.2]] as [number, number][]).map(([x, z], i) => (
        <group key={i} position={[x * 0.77, 0.37, z]} rotation={[0, z > 0 ? (s.steer ?? 0) : 0, 0]}>
          <group rotation={[s.spin ?? 0, 0, 0]}>
            <Cyl r={0.37} h={0.25} rotation={[0, 0, Math.PI / 2]} color={COLORS.rubber} rough={0.9} seg={28} />
            <Cyl r={0.225} h={0.262} rotation={[0, 0, Math.PI / 2]} color={dirt > 0.4 ? "#A99A86" : COLORS.rim} rough={0.3} metal={0.5} seg={24} />
            {[0, 1, 2, 3, 4].map((k) => (
              <Box key={k} size={[0.27, 0.05, 0.2]} position={[0, Math.cos((k * 2 * Math.PI) / 5) * 0.12, Math.sin((k * 2 * Math.PI) / 5) * 0.12]} rotation={[(k * 2 * Math.PI) / 5 + Math.PI / 2, 0, 0]} color="#5D646E" rough={0.5} cast={false} />
            ))}
          </group>
        </group>
      ))}
      <group position={[0, (s.bounce ?? 0) + 0.36, 0]} rotation={[s.pitch ?? 0, 0, s.roll ?? 0]} scale={[1 + sq * 0.35, 1 - sq, 1 + sq * 0.2]}>
        <group position={[0, -0.36, 0]}>
          <mesh geometry={bodyGeo()} castShadow receiveShadow>
            {body}
          </mesh>
          {dustKey ? (
            <mesh geometry={bodyGeo()} receiveShadow renderOrder={1}>
              <DustMat k={dirt} />
            </mesh>
          ) : null}
          {/* paso de ruedas oscuro + bajos */}
          <Box size={[1.5, 0.3, 3.3]} position={[0, 0.42, 0]} {...trim} color="#14151A" cast={false} />
          {/* defensas */}
          <Box size={[1.74, 0.16, 0.2]} radius={0.07} position={[0, 0.41, 1.94]} {...trim} />
          <Box size={[1.74, 0.2, 0.2]} radius={0.08} position={[0, 0.42, -1.92]} {...trim} />
          {/* cara */}
          <Eye side={-1} face={s.face} color={color} dirt={dirt} />
          <Eye side={1} face={s.face} color={color} dirt={dirt} />
          <group position={[0, 0.665, 1.985]}>
            <Mouth w={0.3} smile={s.face.smile} open={s.face.open} h={0.24} floor={-0.27} />
          </group>
          {/* techo, parales y vidrios */}
          <Box size={[wr * 2 + 0.1, 0.1, zFR - zRR + 0.14]} radius={0.05} position={[0, ROOF + 0.02, (zFR + zRR) / 2]} {...pill} />
          {dustKey ? (
            <mesh geometry={geo("roofDust", () => new THREE.PlaneGeometry(wr * 2, zFR - zRR))} position={[0, ROOF + 0.076, (zFR + zRR) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <DustMat k={dirt} />
            </mesh>
          ) : null}
          {[-1, 1].map((x) => (
            <React.Fragment key={x}>
              <Beam a={[x * wb, BELT, zFB]} b={[x * wr, ROOF, zFR]} r={0.045} {...pill} />
              <Beam a={[x * wb, BELT, zMid]} b={[x * wr, ROOF, zMid]} r={0.04} {...pill} color="#20232B" />
              <Beam a={[x * wb, BELT, zRB]} b={[x * wr, ROOF, zRR]} r={0.06} {...pill} />
              <Beam a={[x * 0.52, ROOF + 0.12, -1.5]} b={[x * 0.52, ROOF + 0.12, 0.2]} r={0.022} color="#20232B" rough={0.4} />
              {s.windowDown && x > 0 ? null : (
                <mesh geometry={sideGlass(x, zMid, zFB, zMid, zFR, "a")} renderOrder={1}>
                  <meshStandardMaterial color={COLORS.glass} roughness={0.08} metalness={0.2} transparent opacity={0.34} side={THREE.DoubleSide} depthWrite={false} />
                </mesh>
              )}
              <mesh geometry={sideGlass(x, zRB, zMid, zRR, zMid, "b")} renderOrder={1}>
                <meshStandardMaterial color={COLORS.glass} roughness={0.08} metalness={0.2} transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
              {dustKey ? (
                <mesh geometry={sideGlass(x, zRB, zMid, zRR, zMid, "b")} position={[x * 0.004, 0, 0]} renderOrder={2}>
                  <DustMat k={dirt * 0.8} />
                </mesh>
              ) : null}
              {/* espejos */}
              <Beam a={[x * 0.82, 1.12, 0.78]} b={[x * 0.98, 1.2, 0.76]} r={0.025} color="#20232B" />
              <Box size={[0.2, 0.17, 0.1]} radius={0.045} position={[x * 1.04, 1.25, 0.76]} {...pill} />
              {/* stops */}
              <Box size={[0.24, 0.32, 0.1]} radius={0.045} position={[x * 0.7, 0.86, -1.93]} color="#C4161C" rough={0.25} emissive="#FF2A20" glow={0.35 + brake * 2.6} />
              <Box size={[0.2, 0.08, 0.1]} radius={0.03} position={[x * 0.7, 0.66, -1.935]} color="#F2A33A" rough={0.3} emissive="#FF9A2A" glow={0.2 + brake * 0.6} cast={false} />
              {detail ? <Box size={[0.03, 0.045, 0.2]} radius={0.012} position={[x * 0.875, 0.96, -0.36]} color="#20232B" cast={false} /> : null}
            </React.Fragment>
          ))}
          {s.cabin ? null : s.frontText ? (
            <DustyGlass front dirt={dirt} text={s.frontText} write={1} />
          ) : (
            <mesh geometry={glassFront()} renderOrder={1}>
              <meshStandardMaterial color={COLORS.glass} roughness={0.05} metalness={0.2} transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          )}
          <DustyGlass dirt={dirt} text={s.text ?? ""} write={s.write ?? (s.text ? 1 : 0)} backlit={s.cabin} />
          {detail ? <RearWiper text={s.text ?? "L"} write={s.write ?? 0} active={Boolean(s.wiper)} wave={s.wave} /> : null}
          <group position={[0, 0.72, -1.962]}>
            <Plate />
          </group>
          {/* interior */}
          <Box size={[1.52, 0.02, 2.7]} position={[0, 1.112, -0.45]} color="#2A2D36" cast={false} />
          <Box size={[1.34, 0.02, 1.95]} position={[0, ROOF - 0.045, (zFR + zRR) / 2]} color="#B9B4AA" cast={false} />
          {s.cabin ? null : <Box size={[1.5, 0.12, 0.3]} radius={0.05} position={[0, 1.09, 0.74]} color="#23262F" />}
          {[-1, 1].map((x) => (
            <React.Fragment key={x}>
              {s.cabin && x < 0 ? null : <Box size={[0.5, 0.62, 0.14]} radius={0.06} position={[x * 0.36, 1.2, -0.62]} color="#3A3F4C" />}
              {s.cabin && x < 0 ? null : <Box size={[0.26, 0.17, 0.1]} radius={0.05} position={[x * 0.36, 1.6, -0.64]} color="#3A3F4C" />}
            </React.Fragment>
          ))}
          <Box size={[1.4, 0.4, 0.14]} radius={0.06} position={[0, 1.16, -1.4]} color="#343946" />
          <group position={[0.36, 1.17, 0.3]} rotation={[-0.45, 0, 0]}>
            <mesh geometry={geo("steer", () => new THREE.TorusGeometry(0.19, 0.022, 10, 28))} rotation={[0, 0, (s.steer ?? 0) * 2.4]} castShadow>
              <Mat color="#15161B" rough={0.5} />
            </mesh>
          </group>
          {children}
          {(s.foam ?? 0) > 0.01 ? <FoamOnCar foam={s.foam ?? 0} drip={s.drip ?? 0} /> : null}
        </group>
      </group>
    </group>
  );
};
