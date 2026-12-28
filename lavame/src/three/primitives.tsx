import React, { useEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "../constants";
import { fontsReady } from "../fonts";

/** Piezas base del mundo. Todo es procedural: ni modelos ni imágenes externas. */
const cache = new Map<string, THREE.BufferGeometry>();
export const geo = (key: string, make: () => THREE.BufferGeometry) => {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
};

export type MatProps = { color: string; rough?: number; metal?: number; emissive?: string; glow?: number; env?: number; opacity?: number; flat?: boolean };
type MeshProps = MatProps & { position?: V3; rotation?: V3; scale?: number | V3; cast?: boolean; receive?: boolean };

export const Mat: React.FC<MatProps> = ({ color, rough = 0.75, metal = 0, emissive, glow = 1, env = 1, opacity = 1, flat = false }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={metal} emissive={emissive ?? "#000000"} emissiveIntensity={emissive ? glow : 0} envMapIntensity={env} transparent={opacity < 1} opacity={opacity} flatShading={flat} />
);

export const Box: React.FC<MeshProps & { size: V3; radius?: number }> = ({ size, radius = 0, position, rotation, scale, cast = true, receive = true, ...m }) => (
  <mesh geometry={radius > 0 ? geo(`rb${size}|${radius}`, () => new RoundedBoxGeometry(...size, 4, radius)) : geo(`b${size}`, () => new THREE.BoxGeometry(...size))} position={position} rotation={rotation} scale={scale} castShadow={cast} receiveShadow={receive}>
    <Mat {...m} />
  </mesh>
);
export const Cyl: React.FC<MeshProps & { r: number; r2?: number; h: number; seg?: number }> = ({ r, r2, h, seg = 24, position, rotation, scale, cast = true, receive = true, ...m }) => (
  <mesh geometry={geo(`c${r}|${r2 ?? r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r2 ?? r, r, h, seg))} position={position} rotation={rotation} scale={scale} castShadow={cast} receiveShadow={receive}>
    <Mat {...m} />
  </mesh>
);
export const Ball: React.FC<MeshProps & { r: number; seg?: number }> = ({ r, seg = 20, position, rotation, scale, cast = true, receive = true, ...m }) => (
  <mesh geometry={geo(`s${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)))} position={position} rotation={rotation} scale={scale} castShadow={cast} receiveShadow={receive}>
    <Mat {...m} />
  </mesh>
);

/** Cilindro entre dos puntos (brazos, postes, varillas). */
const UP = new THREE.Vector3(0, 1, 0);
export const Beam: React.FC<MatProps & { a: V3; b: V3; r: number; r2?: number; cast?: boolean }> = ({ a, b, r, r2, cast = true, ...m }) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().divideScalar(len));
  const mid = va.addScaledVector(d, 0.5);
  return (
    <mesh geometry={geo(`c${r}|${r2 ?? r}|1|14`, () => new THREE.CylinderGeometry(r2 ?? r, r, 1, 14))} position={mid} quaternion={q} scale={[1, len, 1]} castShadow={cast} receiveShadow>
      <Mat {...m} />
    </mesh>
  );
};

/** Plano que solo emite luz. */
export const Glow: React.FC<{ size: [number, number]; position?: V3; rotation?: V3; color: string; opacity?: number; map?: THREE.Texture | null; additive?: boolean; double?: boolean; order?: number }> = ({ size, position, rotation, color, opacity = 1, map, additive = true, double = false, order = 2 }) => (
  <mesh position={position} rotation={rotation} renderOrder={order}>
    <planeGeometry args={size} />
    <meshBasicMaterial color={color} map={map ?? undefined} transparent opacity={opacity} toneMapped={false} depthWrite={false} blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} side={double ? THREE.DoubleSide : THREE.FrontSide} fog={false} />
  </mesh>
);

/** Mira siempre a la cámara (destellos, polvo). */
export const Billboard: React.FC<{ position: V3; scale?: number; spin?: number; children: React.ReactNode }> = ({ position, scale = 1, spin = 0, children }) => {
  const camera = useThree((s) => s.camera);
  const q = camera.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spin));
  return (
    <group position={position} quaternion={q} scale={scale}>
      {children}
    </group>
  );
};

/** Muchas copias baratas de una misma pieza (espuma, confeti, gotas). Se calculan en cada cuadro. */
export type Inst = { p: V3; s: number | V3; r?: V3; c?: string };
export const Instances: React.FC<{ id: string; geometry: () => THREE.BufferGeometry; items: Inst[]; max: number; mat: MatProps; cast?: boolean }> = ({ id, geometry, items, max, mat, cast = false }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(
      geo(id, geometry),
      new THREE.MeshStandardMaterial({ color: mat.color, roughness: mat.rough ?? 0.6, metalness: mat.metal ?? 0, transparent: (mat.opacity ?? 1) < 1, opacity: mat.opacity ?? 1, emissive: mat.emissive ?? "#000000", emissiveIntensity: mat.glow ?? 1, side: THREE.DoubleSide }),
      max,
    );
    m.frustumCulled = false;
    m.castShadow = cast;
    m.receiveShadow = true;
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  const n = Math.min(max, items.length);
  for (let i = 0; i < n; i++) {
    const { p, s, r, c } = items[i];
    o.position.set(...p);
    o.rotation.set(...(r ?? [0, 0, 0]));
    if (typeof s === "number") o.scale.setScalar(Math.max(1e-4, s));
    else o.scale.set(...s);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, col.set(c ?? "#ffffff"));
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <primitive object={mesh} />;
};

/**
 * Constructor de escenografía estática: junta cientos de piezas en UNA sola malla con
 * color por vértice. Así la calle entera cuesta una sola llamada de dibujo.
 */
export class Builder {
  private parts: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, color: string, pos: V3, rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    const c = (g.index ? g.toNonIndexed() : g.clone()) as THREE.BufferGeometry;
    c.deleteAttribute("uv");
    c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
    const col = new THREE.Color(color);
    const n = c.attributes.position.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([col.r, col.g, col.b], i * 3);
    c.setAttribute("color", new THREE.BufferAttribute(a, 3));
    this.parts.push(c);
    return this;
  }
  box(size: V3, color: string, pos: V3, rot?: V3) {
    return this.add(new THREE.BoxGeometry(...size), color, pos, rot);
  }
  cyl(r: number, h: number, color: string, pos: V3, rot?: V3, r2 = r, seg = 10) {
    return this.add(new THREE.CylinderGeometry(r2, r, h, seg), color, pos, rot);
  }
  ico(r: number, color: string, pos: V3, scale?: V3, detail = 1) {
    return this.add(new THREE.IcosahedronGeometry(r, detail), color, pos, [0, 0, 0], scale);
  }
  build() {
    const g = mergeGeometries(this.parts, false)!;
    g.computeVertexNormals();
    return g;
  }
}
export const Static: React.FC<{ id: string; make: (b: Builder) => void; rough?: number; cast?: boolean; emissive?: number }> = ({ id, make, rough = 0.85, cast = true }) => (
  <mesh
    geometry={geo(id, () => {
      const b = new Builder();
      make(b);
      return b.build();
    })}
    castShadow={cast}
    receiveShadow
  >
    <meshStandardMaterial vertexColors roughness={rough} />
  </mesh>
);

/* ───────────── Texturas en canvas ───────────── */
export const makeCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};
export const toTexture = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
const texCache = new Map<string, THREE.CanvasTexture>();
/** Textura fija (se dibuja una sola vez). */
export const drawTexture = (id: string, w: number, h: number, draw: Draw) => {
  let t = texCache.get(id);
  if (!t) {
    const c = makeCanvas(w, h);
    draw(c.getContext("2d")!, w, h);
    texCache.set(id, (t = toTexture(c)));
  }
  return t;
};
/** Textura que se vuelve a dibujar en cada cuadro (el polvo donde se escribe). */
export const useLiveTexture = (w: number, h: number, draw: Draw, key: string) => {
  const t = useMemo(() => toTexture(makeCanvas(w, h)), [w, h]);
  const last = useRef("");
  if (last.current !== key) {
    last.current = key;
    const c = t.image as HTMLCanvasElement;
    const g = c.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    draw(g, w, h);
    t.needsUpdate = true;
  }
  return t;
};
/** Textura con texto: espera a que carguen las fuentes antes de dibujar. */
export const useTextTexture = (w: number, h: number, draw: Draw) => {
  const advance = useThree((s) => s.advance);
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  const handle = useRef<number | null>(null);
  useEffect(() => {
    let alive = true;
    handle.current = delayRender("Textura con texto");
    fontsReady.then(() => {
      if (!alive) return;
      const c = makeCanvas(w, h);
      draw(c.getContext("2d")!, w, h);
      setTex(toTexture(c));
    });
    return () => {
      alive = false;
      if (handle.current !== null) continueRender(handle.current);
      handle.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (tex && handle.current !== null) {
      advance(performance.now());
      continueRender(handle.current);
      handle.current = null;
    }
  }, [tex, advance]);
  return tex;
};
