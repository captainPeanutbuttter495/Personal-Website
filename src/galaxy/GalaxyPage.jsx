// src/galaxy/GalaxyPage.jsx
// The landing page: the galaxy scene plus bloom, with the mission-control
// overlay on top.
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useCallback, useEffect, useState } from "react";
import * as THREE from "three";

import { navigateTo } from "../shared/navigate";
import {
  clearReturning,
  isReturning,
  prefersReducedMotion,
  setArrivalColor,
} from "../shared/warp";
import WarpFlash from "../shared/WarpFlash";
import Galaxy from "./Galaxy";
import MissionControl from "./MissionControl";
import { openPlanet, planetRoute } from "./openPlanet";
import {
  BLOOM_INTENSITY,
  BLOOM_SMOOTHING,
  BLOOM_THRESHOLD,
  CAMERA_FOV,
  DEFAULT_CAMERA_POS,
  WARP_FLASH_FULL,
  WARP_FLASH_START,
  WARP_OUT_DURATION,
} from "./tuning";

export default function GalaxyPage() {
  // The focused planet (an entry of the planet registry) or null. It lives
  // here because both the scene and the overlay read and change it.
  const [focused, setFocused] = useState(null);
  // Camera state: "idle" | "focusing" | "locked" | "returning"
  const [mode, setMode] = useState("idle");
  // The warp jump in progress, or null:
  //   { phase: "out", planet, section } - opening a planet's page (section is
  //                                       the id of the one to open it at, if any)
  //   { phase: "in" } - coming back from a planet page
  const [warp, setWarp] = useState(() =>
    isReturning() && !prefersReducedMotion() ? { phase: "in" } : null,
  );
  const warping = warp !== null;

  useEffect(() => {
    clearReturning();
  }, []);

  // Nothing can be focused, released or opened in the middle of a warp.
  const onFocus = useCallback(
    (planet) => {
      if (warping) return;
      setFocused(planet);
      setMode("focusing");
    },
    [warping],
  );

  const onClear = useCallback(() => {
    if (warping) return;
    setFocused(null);
    setMode("returning");
    document.body.style.cursor = "default";
  }, [warping]);

  const onOpen = useCallback(
    (planet, sectionId) => {
      if (warping) return;

      // External sites open in a new tab, with the galaxy left as it is.
      if (!planet.route || prefersReducedMotion()) {
        openPlanet(planet, sectionId);
        return;
      }

      // Fetch the page while the warp plays.
      planet.load?.().catch(() => {});
      setFocused(planet);
      setMode("focusing");
      setWarp({ phase: "out", planet, section: sectionId });
      document.body.style.cursor = "default";
    },
    [warping],
  );

  const onWarpDone = useCallback((finished) => {
    if (finished.phase === "out") {
      // The planet page appears out of the flash this page ends on. The
      // warp stays set, so the flash holds until that page takes over.
      setArrivalColor(finished.planet.color);
      navigateTo(planetRoute(finished.planet, finished.section));
    } else {
      setWarp(null);
    }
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
          fov: CAMERA_FOV,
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
          onOpen={onOpen}
          onClear={onClear}
          warp={warp}
          onWarpDone={onWarpDone}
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
        warping={warping}
        onFocus={onFocus}
        onOpen={onOpen}
        onClear={onClear}
      />

      {warp?.phase === "out" && (
        <WarpFlash
          mode="in"
          color={warp.planet.color}
          delay={WARP_OUT_DURATION * WARP_FLASH_START}
          duration={WARP_OUT_DURATION * (WARP_FLASH_FULL - WARP_FLASH_START)}
        />
      )}
    </div>
  );
}
