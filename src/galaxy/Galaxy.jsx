// src/galaxy/Galaxy.jsx
import { OrbitControls } from "@react-three/drei";
import { useRef } from "react";

import Starfield from "../shared/Starfield";
import Nebula from "./Nebula";
import SpiralGalaxy from "./SpiralGalaxy";
import PlanetSphere from "./PlanetSphere";
import SphereRing from "./SphereRing";
import Pulsar from "./Pulsar";
import Satellite from "./Satellite";
import AsteroidBelt from "./AsteroidBelt";
import Comet from "./Comet";
import CameraRig from "./CameraRig";
import Constellations from "./Constellations";
import WarpStreaks from "./WarpStreaks";

import { planetsInRing } from "../planets";
import { planetPosition } from "./layout";
import {
  CENTER_LABEL_FONT_SIZE,
  CENTER_LABEL_HEIGHT,
  CENTER_PARTICLES,
  CENTER_RADIUS,
  COURSES_RING_RADIUS,
  DISABLE_AUTOROTATE_ON_FOCUS,
  PROJECTS_RING_RADIUS,
  STAR_COUNT,
} from "./tuning";

const CENTER_PLANET = planetsInRing("center")[0];
const PROJECT_PLANETS = planetsInRing("projects");
const COURSE_PLANETS = planetsInRing("courses");

/**
 * The 3D scene. Which planet is focused lives in GalaxyPage, because the
 * mission-control overlay outside the canvas reads and changes it too.
 */
export default function Galaxy({
  focused,
  mode,
  setMode,
  onFocus,
  onOpen,
  onClear,
  warp,
  onWarpDone,
}) {
  const controlsRef = useRef();
  const focusPoint = focused ? planetPosition(focused) : null;

  return (
    <>
      <ambientLight intensity={0.08} />

      <Nebula />
      <Constellations />
      <Starfield count={STAR_COUNT} />
      <SpiralGalaxy />
      <Pulsar />
      <AsteroidBelt />
      <Comet />

      {/* Invisible backdrop: clicking empty space clears the selection */}
      <mesh onPointerDown={onClear} visible={false}>
        <boxGeometry args={[4000, 4000, 4000]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Inner ring: research and work projects */}
      <SphereRing
        planets={PROJECT_PLANETS}
        radius={PROJECTS_RING_RADIUS}
        focused={focused}
        onSelect={onFocus}
        onOpen={onOpen}
      />

      {/* Outer ring: coursework */}
      <SphereRing
        planets={COURSE_PLANETS}
        radius={COURSES_RING_RADIUS}
        focused={focused}
        onSelect={onFocus}
        onOpen={onOpen}
      />

      {/* Centre planet */}
      <PlanetSphere
        planet={CENTER_PLANET}
        position={planetPosition(CENTER_PLANET)}
        radius={CENTER_RADIUS}
        particleCount={CENTER_PARTICLES}
        labelHeight={CENTER_LABEL_HEIGHT}
        labelFontSize={CENTER_LABEL_FONT_SIZE}
        onSelect={onFocus}
        onOpen={onOpen}
      />
      <Satellite position={planetPosition(CENTER_PLANET)} />

      <OrbitControls
        ref={controlsRef}
        enabled={!warp} // the warp flies the camera itself
        enableZoom
        enablePan={false}
        minDistance={24}
        maxDistance={300}
        autoRotate={
          !warp && (DISABLE_AUTOROTATE_ON_FOCUS ? !focusPoint : true)
        }
        autoRotateSpeed={0.2}
      />

      <CameraRig
        focusPoint={focusPoint}
        mode={mode}
        setMode={setMode}
        controlsRef={controlsRef}
        warp={warp}
        onWarpDone={onWarpDone}
      />

      {/* After CameraRig, so the streaks follow where it just put the camera */}
      <WarpStreaks warp={warp} />
    </>
  );
}
