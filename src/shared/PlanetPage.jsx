// src/shared/PlanetPage.jsx
import { Canvas } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";

import PlanetNavbar from "./PlanetNavbar";
import PlanetModal from "./PlanetModal";
import WarpArrival from "./WarpArrival";
import { openModal, useActivePanel } from "./modalStore";
import { goBack } from "./navigate";

const DEFAULT_CAMERA = { fov: 50, near: 0.1, far: 1000, position: [0, 0, 30] };
const DEFAULT_DPR = [1, 2];

/**
 * Shell shared by every planet page: full-screen scene, navbar, content modal.
 * A panel id in the URL hash (/COMP484#assignments) opens that panel straight
 * away; the galaxy's moons link to pages that way.
 *
 * @param {Object} props.content  - panels keyed by nav item id
 * @param {Object} props.theme    - colours for navbar and modal
 * @param {Array}  props.navItems - [{ id, label }]
 * @param {Object} props.camera   - react-three-fiber camera props
 * @param {Array}  props.dpr      - [lowest, highest] pixel ratio to draw at;
 *                                  lower the top one for a costly scene
 * @param {boolean} props.canvas  - false when the scene renders its own canvas
 * @param {ReactNode} props.overlay - anything the page lays over its scene,
 *                                    outside the canvas
 * @param {ReactNode} props.children - the planet's scene
 */
export default function PlanetPage({
  content,
  theme,
  navItems,
  camera = DEFAULT_CAMERA,
  dpr = DEFAULT_DPR,
  background = "#000",
  canvas = true,
  overlay,
  children,
}) {
  const activePanel = useActivePanel();

  // After useActivePanel on purpose: its clean-up closes the panel, and in
  // development React runs every effect twice.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id && Object.hasOwn(content, id)) openModal(id);
  }, [content]);

  return (
    <div
      style={{ position: "fixed", inset: 0, background, overflow: "hidden" }}
    >
      {canvas ? (
        <Canvas
          style={{ width: "100%", height: "100%", display: "block" }}
          camera={camera}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
          dpr={dpr}
        >
          {children}
        </Canvas>
      ) : (
        children
      )}

      {overlay}

      <PlanetNavbar
        items={navItems}
        activeItem={activePanel}
        onItemSelect={openModal}
        onBack={goBack}
        theme={theme}
      />

      <PlanetModal content={content} theme={theme} activePanel={activePanel} />

      <WarpArrival />
    </div>
  );
}
