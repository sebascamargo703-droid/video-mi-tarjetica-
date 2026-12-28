import React, { useEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { COLORS, type V3, VIDEO } from "../constants";

export type Cam = { pos: V3; target: V3; fov: number; roll?: number };

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...cam.pos);
  camera.fov = cam.fov;
  camera.near = 0.06;
  camera.far = 240;
  camera.up.set(0, 1, 0);
  camera.lookAt(...cam.target);
  if (cam.roll) camera.rotateZ(cam.roll);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = 0.42;
    return () => {
      scene.environment = null;
      tex.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

export type StageProps = { cam: Cam; focus: V3; children: React.ReactNode; indoor?: boolean; sun?: V3; sunK?: number; exposure?: number; cabinLight?: V3; dim?: number };
/** Lienzo 3D: luz de atardecer. `focus` es el centro de la zona con sombras nítidas. */
export const Stage: React.FC<StageProps> = ({ cam, focus, children, indoor = false, sun = [-7, 8, 7], sunK = 1, exposure = 1.08, cabinLight }) => (
  <ThreeCanvas width={VIDEO.width} height={VIDEO.height} shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure }} camera={{ fov: cam.fov, position: cam.pos }} style={{ position: "absolute", inset: 0 }}>
    <color attach="background" args={[COLORS.haze]} />
    <fog attach="fog" args={[COLORS.haze, 34, 130]} />
    <Rig cam={cam} />
    <Env />
    <hemisphereLight args={["#FFD9C2", "#6A4A66", (indoor ? 1.25 : 1.05) * (0.35 + 0.65 * sunK)]} />
    <directionalLight
      position={[focus[0] + sun[0], sun[1], focus[2] + sun[2]]}
      target-position={focus}
      intensity={2.5 * sunK}
      color="#FFD3A1"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0006}
      shadow-normalBias={0.03}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-camera-near={0.5}
      shadow-camera-far={34}
    />
    <directionalLight position={[focus[0] + 12, 5, focus[2] - 3]} intensity={0.9 * sunK} color="#FF9A5A" />
    {/* siempre presente (así no se recompilan los materiales entre tomas) */}
    <pointLight position={cabinLight ?? [0, -50, 0]} intensity={cabinLight ? 1.5 : 0} color="#FFE0B8" distance={4} decay={1.6} />
    {children}
  </ThreeCanvas>
);
