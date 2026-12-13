// src/planets/smart-textile/ToriiGate.jsx
// A vermilion torii standing in the pond, so the water mirrors it: two
// leaning pillars, a tie beam through them, and the two top beams that curve
// up at their ends.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import {
  TORII_COLOR,
  TORII_GLOW,
  TORII_POSITION,
  TORII_ROOF_COLOR,
  TORII_SCALE,
  TORII_TURN,
} from "./tuning";

const PILLAR_SPACING = 3.6; // from the middle of the gate to each pillar
const PILLAR_HEIGHT = 9.6; // the bottom 0.8 of it is under the water
const PILLAR_LEAN = 0.035; // radians, toward the middle

/** A beam whose ends curve upward. */
function buildCurvedBeam(length, height, depth) {
  const beam = new THREE.BoxGeometry(length, height, depth, 20, 1, 1);
  const position = beam.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    position.setY(i, position.getY(i) + 0.014 * x * x);
  }
  beam.computeVertexNormals();
  return beam;
}

export default function ToriiGate() {
  const parts = useMemo(
    () => ({
      lintel: buildCurvedBeam(11.2, 0.55, 0.7),
      roof: buildCurvedBeam(12.4, 0.45, 1.0),
      paint: new THREE.MeshStandardMaterial({
        color: TORII_COLOR,
        emissive: TORII_COLOR,
        emissiveIntensity: TORII_GLOW,
        roughness: 0.55,
      }),
      dark: new THREE.MeshStandardMaterial({
        color: TORII_ROOF_COLOR,
        roughness: 0.8,
      }),
    }),
    [],
  );

  useEffect(
    () => () => {
      for (const part of Object.values(parts)) part.dispose();
    },
    [parts],
  );

  const { lintel, roof, paint, dark } = parts;

  return (
    <group
      position={[TORII_POSITION[0], 0, TORII_POSITION[1]]}
      rotation={[0, THREE.MathUtils.degToRad(TORII_TURN), 0]}
      scale={TORII_SCALE}
    >
      {[-1, 1].map((side) => (
        <group key={side} position={[side * PILLAR_SPACING, 0, 0]}>
          <mesh
            material={paint}
            position={[0, PILLAR_HEIGHT / 2 - 0.8, 0]}
            rotation={[0, 0, side * PILLAR_LEAN]}
          >
            <cylinderGeometry args={[0.4, 0.46, PILLAR_HEIGHT, 14]} />
          </mesh>
          {/* The dark footing each pillar stands in. */}
          <mesh material={dark} position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.6, 0.68, 1.1, 14]} />
          </mesh>
        </group>
      ))}

      {/* The tie beam through the pillars, and the strut above its middle. */}
      <mesh material={paint} position={[0, 6.5, 0]}>
        <boxGeometry args={[9.4, 0.5, 0.36]} />
      </mesh>
      <mesh material={paint} position={[0, 7.5, 0]}>
        <boxGeometry args={[0.5, 1.6, 0.3]} />
      </mesh>

      <mesh geometry={lintel} material={paint} position={[0, 8.75, 0]} />
      <mesh geometry={roof} material={dark} position={[0, 9.25, 0]} />
    </group>
  );
}
