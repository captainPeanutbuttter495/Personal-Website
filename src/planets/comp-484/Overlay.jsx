// src/planets/comp-484/Overlay.jsx
import { createPortal, useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/**
 * Draws its children over the finished picture, after the trip's effects
 * have been laid on it. The things to click live here: the kaleidoscope
 * would otherwise mirror them all over the screen, and a click would land
 * where the thing looks to be and not where it is.
 */
export default function Overlay({ children }) {
  const scene = useMemo(() => new THREE.Scene(), []);

  // After the effects, which draw at 1.
  useFrame(({ gl, camera }) => {
    const clears = gl.autoClear;
    gl.autoClear = false;
    gl.setRenderTarget(null);
    gl.clearDepth();
    gl.render(scene, camera);
    gl.autoClear = clears;
  }, 2);

  return createPortal(children, scene);
}
