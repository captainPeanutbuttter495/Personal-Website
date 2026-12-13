// src/galaxy/SphereRing.jsx
import * as THREE from "three";

import Moons from "./Moons";
import PlanetSphere from "./PlanetSphere";
import { planetPosition } from "./layout";
import {
  LABEL_FONT_SIZE,
  LABEL_HEIGHT,
  ORBIT_COLOR,
  ORBIT_OPACITY,
  ORBIT_WIDTH,
  SPHERE_PARTICLES,
  SPHERE_RADIUS,
} from "./tuning";

/**
 * The planets of one ring (positions come from layout.js), with the orbit
 * drawn as a faint ring so the formation reads as a circle however many
 * planets are on it (three planets alone look like a triangle). A planet
 * whose page has sections gets a moon for each one.
 */
export default function SphereRing({
  planets,
  radius,
  focused,
  onSelect,
  onOpen,
}) {
  return (
    <>
      {/* Orbit path. It has no pointer handlers, so clicks pass through it. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry
          args={[radius - ORBIT_WIDTH / 2, radius + ORBIT_WIDTH / 2, 256]}
        />
        <meshBasicMaterial
          color={ORBIT_COLOR}
          transparent
          opacity={ORBIT_OPACITY}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {planets.map((planet) => (
        <PlanetSphere
          key={planet.label}
          planet={planet}
          position={planetPosition(planet)}
          radius={SPHERE_RADIUS}
          particleCount={SPHERE_PARTICLES}
          labelHeight={LABEL_HEIGHT}
          labelFontSize={LABEL_FONT_SIZE}
          onSelect={onSelect}
          onOpen={onOpen}
        />
      ))}

      {planets
        .filter((planet) => planet.sections)
        .map((planet) => (
          <Moons
            key={planet.label}
            planet={planet}
            position={planetPosition(planet)}
            focused={focused}
            onSelect={onSelect}
            onOpen={onOpen}
          />
        ))}
    </>
  );
}
