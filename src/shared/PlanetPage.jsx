// src/shared/PlanetPage.jsx
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

import PlanetNavbar from "./PlanetNavbar";
import PlanetModal from "./PlanetModal";
import WarpArrival from "./WarpArrival";
import { openModal, useActivePanel } from "./modalStore";
import { goBack } from "./navigate";

const DEFAULT_CAMERA = { fov: 50, near: 0.1, far: 1000, position: [0, 0, 30] };

/**
 * Shell shared by every planet page: full-screen scene, navbar, content modal.
 *
 * @param {Object} props.content  - panels keyed by nav item id
 * @param {Object} props.theme    - colours for navbar and modal
 * @param {Array}  props.navItems - [{ id, label }]
 * @param {Object} props.camera   - react-three-fiber camera props
 * @param {boolean} props.canvas  - false when the scene renders its own canvas
 * @param {ReactNode} props.children - the planet's scene
 */
export default function PlanetPage({
  content,
  theme,
  navItems,
  camera = DEFAULT_CAMERA,
  background = "#000",
  canvas = true,
  children,
}) {
  const activePanel = useActivePanel();

  return (
    <div
      style={{ position: "fixed", inset: 0, background, overflow: "hidden" }}
    >
      {canvas ? (
        <Canvas
          style={{ width: "100%", height: "100%", display: "block" }}
          camera={camera}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
          dpr={[1, 2]}
        >
          {children}
        </Canvas>
      ) : (
        children
      )}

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
