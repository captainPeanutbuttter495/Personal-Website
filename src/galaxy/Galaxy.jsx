// src/galaxy/Galaxy.jsx
import { OrbitControls } from "@react-three/drei";
import { useCallback, useRef, useState } from "react";

import Starfield from "../shared/Starfield";
import SpiralGalaxy from "./SpiralGalaxy";
import PlanetSphere from "./PlanetSphere";
import SphereRing from "./SphereRing";
import ShootingStars from "./ShootingStars";
import Pulsar from "./Pulsar";
import CameraRig from "./CameraRig";

import { planetsInRing } from "../planets";
import {
  CENTER_LABEL_FONT_SIZE,
  CENTER_LABEL_HEIGHT,
  CENTER_PARTICLES,
  CENTER_RADIUS,
  COURSES_RING_ANGLE_OFFSET,
  COURSES_RING_RADIUS,
  DISABLE_AUTOROTATE_ON_FOCUS,
  PROJECTS_RING_RADIUS,
  STAR_COUNT,
} from "./tuning";

const CENTER_PLANET = planetsInRing("center")[0];
const PROJECT_PLANETS = planetsInRing("projects");
const COURSE_PLANETS = planetsInRing("courses");

export default function Galaxy() {
  const controlsRef = useRef();
  const [focusPoint, setFocusPoint] = useState(null);
  const [mode, setMode] = useState("idle");

  const onSelectSphere = useCallback((pos) => {
    setFocusPoint(pos);
    setMode("focusing");
  }, []);

  const onClearSelection = useCallback(() => {
    setFocusPoint(null);
    setMode("returning");
    document.body.style.cursor = "default";
  }, []);

  return (
    <>
      <ambientLight intensity={0.08} />

      <Starfield count={STAR_COUNT} />
      <ShootingStars />
      <SpiralGalaxy />
      <Pulsar />

      {/* Invisible backdrop: clicking empty space clears the selection */}
      <mesh onPointerDown={onClearSelection} visible={false}>
        <boxGeometry args={[4000, 4000, 4000]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Inner ring: research and work projects */}
      <SphereRing
        planets={PROJECT_PLANETS}
        radius={PROJECTS_RING_RADIUS}
        onSelect={onSelectSphere}
      />

      {/* Outer ring: coursework */}
      <SphereRing
        planets={COURSE_PLANETS}
        radius={COURSES_RING_RADIUS}
        angleOffset={COURSES_RING_ANGLE_OFFSET}
        onSelect={onSelectSphere}
      />

      {/* Centre planet */}
      <PlanetSphere
        position={[0, 0, 0]}
        label={CENTER_PLANET.label}
        color={CENTER_PLANET.color}
        radius={CENTER_RADIUS}
        particleCount={CENTER_PARTICLES}
        labelHeight={CENTER_LABEL_HEIGHT}
        labelFontSize={CENTER_LABEL_FONT_SIZE}
        onSelect={onSelectSphere}
        route={CENTER_PLANET.route}
      />

      <OrbitControls
        ref={controlsRef}
        enableZoom
        enablePan={false}
        minDistance={24}
        maxDistance={300}
        autoRotate={DISABLE_AUTOROTATE_ON_FOCUS ? !focusPoint : true}
        autoRotateSpeed={0.2}
      />

      <CameraRig
        focusPoint={focusPoint}
        mode={mode}
        setMode={setMode}
        controlsRef={controlsRef}
      />
    </>
  );
}
