// src/planets/about-me/PaperPlane.jsx
// A paper plane, thrown from the flight case. It is tossed up, then glides
// out over the sea, weaving, on a path of its own, and comes down on the
// water, where it floats a moment and is gone.
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

import { islandHeightAt } from "./islandShape";
import {
  PLANE_FADE,
  PLANE_SINK,
  PLANE_SIZE,
  PLANE_SPEED,
  PLANE_TOSS,
  PLANE_WEAVE,
} from "./tuning";

const { smoothstep } = THREE.MathUtils;

/**
 * @param {Object} props.flight - where and when it was thrown, and its path:
 *   { id, born, from: [x, y, z], heading, curve, weaveSpeed, phase, speed }
 * @param {BufferGeometry} props.geometry - its shape (see planeShape.js)
 * @param {Material} props.material
 * @param {Function} props.onLand - called with x and z when it lands on the sea
 * @param {Function} props.onGone - called with its id once it has faded
 */
export default function PaperPlane({ flight, geometry, material, onLand, onGone }) {
  const ref = useRef();
  const state = useRef({
    x: flight.from[0],
    y: flight.from[1],
    z: flight.from[2],
    landedAt: null,
    gone: false,
  });

  useFrame(({ clock }, delta) => {
    const plane = ref.current;
    if (!plane) return;
    const dt = Math.min(delta, 0.1);
    const now = clock.elapsedTime;
    const age = now - flight.born;
    const s = state.current;

    if (s.landedAt === null) {
      // Its way bends slowly one way and weaves from side to side.
      const weave = Math.sin(age * flight.weaveSpeed + flight.phase);
      const heading = flight.heading + flight.curve * age + weave * PLANE_WEAVE;
      const turning =
        flight.curve +
        Math.cos(age * flight.weaveSpeed + flight.phase) * flight.weaveSpeed * PLANE_WEAVE;
      const speed = PLANE_SPEED * flight.speed;

      // Thrown upward, it soon tips over into a glide and sinks, nodding.
      const climb =
        PLANE_TOSS * Math.exp(-age / 0.6) -
        PLANE_SINK * (1 - Math.exp(-age / 1.5)) +
        Math.sin(age * 1.7 + flight.phase) * 0.6;

      s.x += Math.sin(heading) * speed * dt;
      s.z += Math.cos(heading) * speed * dt;
      s.y += climb * dt;

      plane.rotation.set(-Math.atan2(climb, speed), heading, -turning * 0.7, "YXZ");

      const ground = Math.max(islandHeightAt(s.x, s.z), 0);
      if (s.y <= ground + 0.2) {
        s.y = ground + 0.2;
        s.landedAt = now;
        plane.rotation.set(0, heading, 0, "YXZ");
        if (ground === 0) onLand?.(s.x, s.z);
      }
      plane.position.set(s.x, s.y, s.z);
    } else {
      // Afloat, rocking a little, then gone.
      const afloat = now - s.landedAt;
      const left = 1 - smoothstep(afloat, PLANE_FADE * 0.5, PLANE_FADE);
      plane.scale.setScalar(PLANE_SIZE * Math.max(left, 0.001));
      plane.rotation.z = Math.sin(afloat * 2.2) * 0.12;

      if (left === 0 && !s.gone) {
        s.gone = true;
        onGone(flight.id);
      }
    }
  });

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={material}
      position={flight.from}
      scale={PLANE_SIZE}
      raycast={() => null}
    />
  );
}
