// src/galaxy/Satellite.jsx
// A small satellite in orbit round the centre planet: a gold body, a dish,
// two blue solar wings and a light that blinks. It keeps the same face to
// the planet all the way round, as a real one does.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { prefersReducedMotion } from "../shared/warp";
import {
  SATELLITE_BLINK_COLOR,
  SATELLITE_BLINK_EVERY,
  SATELLITE_BODY_COLOR,
  SATELLITE_BRIGHTNESS,
  SATELLITE_ORBIT_RADIUS,
  SATELLITE_ORBIT_SPEED,
  SATELLITE_ORBIT_TILT,
  SATELLITE_PANEL_COLOR,
  SATELLITE_SIZE,
} from "./tuning";

// Where it sits when nothing may move (reduced motion): in front of the
// planet and to one side.
const STILL_ANGLE = 1.1;

/**
 * @param {number[]} props.position - the centre of the planet it orbits
 */
export default function Satellite({ position }) {
  const armRef = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);

  // The galaxy has next to no light of its own, so these are plain colours
  // that do not need any.
  const looks = useMemo(() => {
    const plain = (color, brightness = SATELLITE_BRIGHTNESS) =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(brightness),
      });
    return {
      body: plain(SATELLITE_BODY_COLOR),
      wing: plain(SATELLITE_PANEL_COLOR),
      frame: plain("#AEB8C8", SATELLITE_BRIGHTNESS * 0.8),
      blink: plain(SATELLITE_BLINK_COLOR, 2),
    };
  }, []);
  const blinkOn = useMemo(
    () => new THREE.Color(SATELLITE_BLINK_COLOR).multiplyScalar(2.2),
    [],
  );

  useEffect(
    () => () => {
      for (const look of Object.values(looks)) look.dispose();
    },
    [looks],
  );

  useFrame(({ clock }) => {
    if (still) return;
    const now = clock.elapsedTime;
    if (armRef.current) {
      armRef.current.rotation.y = STILL_ANGLE + now * SATELLITE_ORBIT_SPEED;
    }
    // A short flash, then dark until the next.
    const lit = (now % SATELLITE_BLINK_EVERY) < 0.18;
    looks.blink.color.copy(blinkOn).multiplyScalar(lit ? 1 : 0.12);
  });

  return (
    <group position={position} rotation={SATELLITE_ORBIT_TILT}>
      {/* The arm turns round the planet and carries the satellite at its end. */}
      <group ref={armRef} rotation={[0, STILL_ANGLE, 0]}>
        <group position={[SATELLITE_ORBIT_RADIUS, 0, 0]} scale={SATELLITE_SIZE}>
          <mesh material={looks.body}>
            <boxGeometry args={[1, 0.8, 0.8]} />
          </mesh>

          {/* The dish, on the side facing the planet. */}
          <mesh material={looks.frame} position={[-0.75, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.45, 0.5, 14, 1, true]} />
          </mesh>

          {/* The solar wings, out along the line of its flight. */}
          {[-1, 1].map((side) => (
            <group key={side} position={[0, 0, side * 1.75]}>
              <mesh material={looks.frame} position={[0, 0, -side * 0.75]}>
                <boxGeometry args={[0.08, 0.08, 0.7]} />
              </mesh>
              <mesh material={looks.wing}>
                <boxGeometry args={[0.06, 0.9, 2.1]} />
              </mesh>
              <mesh material={looks.frame} position={[0, 0, 0]}>
                <boxGeometry args={[0.08, 0.94, 0.06]} />
              </mesh>
            </group>
          ))}

          <mesh material={looks.blink} position={[0.3, 0.5, 0]}>
            <sphereGeometry args={[0.13, 8, 6]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
