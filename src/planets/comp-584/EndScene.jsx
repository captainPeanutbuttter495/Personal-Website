// src/planets/comp-584/EndScene.jsx
// COMP 584's scene: Minecraft's End. A blocky island floats in front of a
// black hole that fills the sky, after the End of the IterationT shader pack.
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

import { prefersReducedMotion } from "../../shared/warp";
import BlackHoleSky from "./BlackHoleSky";
import EndIsland from "./EndIsland";
import PortalParticles from "./PortalParticles";
import {
  AMBIENT_COLOR,
  AMBIENT_INTENSITY,
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_MAX_DISTANCE,
  CAMERA_MAX_POLAR,
  CAMERA_MIN_DISTANCE,
  CAMERA_MIN_POLAR,
  CAMERA_TARGET,
  FILL_LIGHT_COLOR,
  FILL_LIGHT_INTENSITY,
  HOLE_DIRECTION,
  HOLE_LIGHT_COLOR,
  HOLE_LIGHT_INTENSITY,
  NARROW_WIDTH,
  SKY_STEPS,
  SKY_STEPS_LOW,
  SLEEPING_TAB_FPS,
} from "./tuning";

// The disk's light falls on the island from where the hole is.
const HOLE_LIGHT_POSITION = HOLE_DIRECTION.clone().multiplyScalar(100).toArray();
const FILL_LIGHT_POSITION = [20, 40, 60];

export default function EndScene() {
  const still = useMemo(() => prefersReducedMotion(), []);
  const narrow = useThree((state) => state.size.width < NARROW_WIDTH);
  const setDpr = useThree((state) => state.setDpr);

  // Set when the frame rate sags: the scene then draws fewer pixels and
  // takes fewer steps per ray of the sky.
  const [struggling, setStruggling] = useState(false);
  useEffect(() => {
    if (struggling) setDpr(1);
  }, [struggling, setDpr]);

  return (
    <>
      <PerformanceMonitor
        onDecline={({ fps }) => {
          if (fps > SLEEPING_TAB_FPS) setStruggling(true);
        }}
      />

      {/* The island turns by itself, so the camera does not auto-rotate and
          the hole stays where it is in the sky. */}
      <OrbitControls
        target={CAMERA_TARGET}
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minDistance={CAMERA_MIN_DISTANCE}
        maxDistance={CAMERA_MAX_DISTANCE}
        minPolarAngle={THREE.MathUtils.degToRad(CAMERA_MIN_POLAR)}
        maxPolarAngle={THREE.MathUtils.degToRad(CAMERA_MAX_POLAR)}
      />

      <ambientLight color={AMBIENT_COLOR} intensity={AMBIENT_INTENSITY} />
      <directionalLight
        color={HOLE_LIGHT_COLOR}
        intensity={HOLE_LIGHT_INTENSITY}
        position={HOLE_LIGHT_POSITION}
      />
      <directionalLight
        color={FILL_LIGHT_COLOR}
        intensity={FILL_LIGHT_INTENSITY}
        position={FILL_LIGHT_POSITION}
      />

      <BlackHoleSky
        steps={struggling || narrow ? SKY_STEPS_LOW : SKY_STEPS}
        still={still}
      />
      <EndIsland still={still} />
      <PortalParticles still={still} />

      {/* The composer turns the renderer's own tone mapping off, so it is
          done here instead, after the bloom: the bloom then sees how bright
          things really are and picks out only the disk and the crystals. */}
      <EffectComposer multisampling={struggling ? 0 : 4}>
        <Bloom
          intensity={BLOOM_INTENSITY}
          luminanceThreshold={BLOOM_THRESHOLD}
          luminanceSmoothing={BLOOM_SMOOTHING}
          mipmapBlur
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}
