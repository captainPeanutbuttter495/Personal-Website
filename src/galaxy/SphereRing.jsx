// src/galaxy/SphereRing.jsx
import * as THREE from "three";

import PlanetSphere from "./PlanetSphere";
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
 * Planets spaced evenly on a circle around the centre, with the orbit drawn
 * as a faint ring so the formation reads as a circle however many planets
 * are on it (three planets alone look like a triangle).
 */
export default function SphereRing({ planets, radius, angleOffset = 0, onSelect }) {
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

      {planets.map((planet, i) => {
        const angle = angleOffset + (i / planets.length) * Math.PI * 2;

        return (
          <PlanetSphere
            key={planet.label}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            label={planet.label}
            color={planet.color}
            radius={SPHERE_RADIUS}
            particleCount={SPHERE_PARTICLES}
            labelHeight={LABEL_HEIGHT}
            labelFontSize={LABEL_FONT_SIZE}
            onSelect={onSelect}
            url={planet.url}
            route={planet.route}
          />
        );
      })}
    </>
  );
}
