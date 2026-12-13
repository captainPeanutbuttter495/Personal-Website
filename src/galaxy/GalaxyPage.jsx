// src/galaxy/GalaxyPage.jsx
// The landing page: the galaxy scene plus bloom, with the mission-control
// overlay on top.
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useCallback, useState } from "react";
import * as THREE from "three";

import Galaxy from "./Galaxy";
import MissionControl from "./MissionControl";
import {
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  DEFAULT_CAMERA_POS,
} from "./tuning";

export default function GalaxyPage() {
  // The focused planet (an entry of the planet registry) or null. It lives
  // here because both the scene and the overlay read and change it.
  const [focused, setFocused] = useState(null);
  // Camera state: "idle" | "focusing" | "locked" | "returning"
  const [mode, setMode] = useState("idle");

  const onFocus = useCallback((planet) => {
    setFocused(planet);
    setMode("focusing");
  }, []);

  const onClear = useCallback(() => {
    setFocused(null);
    setMode("returning");
    document.body.style.cursor = "default";
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        backgroundColor: "black",
        overflow: "hidden",
      }}
    >
      <Canvas
        style={{ width: "100%", height: "100%", display: "block" }}
        camera={{
          position: DEFAULT_CAMERA_POS.toArray(),
          fov: 60,
          near: 0.1,
          far: 3000,
        }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <Galaxy
          focused={focused}
          mode={mode}
          setMode={setMode}
          onFocus={onFocus}
          onClear={onClear}
        />

        <EffectComposer>
          <Bloom
            intensity={BLOOM_INTENSITY}
            luminanceThreshold={BLOOM_THRESHOLD}
            luminanceSmoothing={BLOOM_SMOOTHING}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>

      <MissionControl
        focused={focused}
        mode={mode}
        onFocus={onFocus}
        onClear={onClear}
      />
    </div>
  );
}
