// src/planets/challenge-platform/Sparks.jsx
// The sparks a weld throws: points that leave the seam white-hot, slow, and
// go out through amber to red. The state says each frame where sparks are
// wanted and how many; they are flown here.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { shared } from "./shared";
import { COLORS, SPARK_LIFE, SPARK_SIZE, SPARK_SLOTS, SPARK_SPEED } from "./tuning";
import { between } from "./yardState";

function buildSparks() {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(SPARK_SLOTS * 3), 3);
  const left = new THREE.BufferAttribute(new Float32Array(SPARK_SLOTS), 1); // 1 new, 0 out
  position.setUsage(THREE.DynamicDrawUsage);
  left.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("aLeft", left);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uSize: { value: SPARK_SIZE },
      uHot: { value: new THREE.Color(COLORS.weld) },
      uWarm: { value: new THREE.Color(COLORS.amber) },
    },
    vertexShader: /* glsl */ `
      attribute float aLeft;
      uniform float uPixels, uSize;
      varying float vLeft;

      void main() {
        vLeft = aLeft;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (0.35 + 0.65 * aLeft) * uPixels / max(-mv.z, 0.1);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uHot, uWarm;
      varying float vLeft;

      void main() {
        if (vLeft <= 0.0) discard;
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.1, 0.5, edge);
        float left = clamp(vLeft, 0.0, 1.0);
        // White-hot at first, then amber, then a dull red as it goes out.
        vec3 color = mix(uWarm * vec3(1.0, 0.45, 0.25), uWarm, smoothstep(0.0, 0.45, left));
        color = mix(color, uHot, smoothstep(0.55, 1.0, left));
        gl_FragColor = vec4(color * disc * (0.4 + 2.2 * left), 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

const way = new THREE.Vector3(); // scratch

/** @param {Object} props.yard - the scene's state */
export default function Sparks({ yard }) {
  const sparks = useMemo(() => buildSparks(), []);
  // What each spark is doing: which way it flies, and how long it has left
  // out of how long it had.
  const flight = useMemo(
    () => ({
      speed: new Float32Array(SPARK_SLOTS * 3),
      left: new Float32Array(SPARK_SLOTS),
      life: new Float32Array(SPARK_SLOTS).fill(1),
      next: 0,
    }),
    [],
  );

  useEffect(
    () => () => {
      sparks.geometry.dispose();
      sparks.material.dispose();
    },
    [sparks],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const position = sparks.geometry.attributes.position;
    const shown = sparks.geometry.attributes.aLeft;

    for (const { spot, away, count } of yard.sparks) {
      for (let k = 0; k < count; k++) {
        const i = flight.next;
        flight.next = (flight.next + 1) % SPARK_SLOTS;

        // Off the plate, anywhere in the half of space that faces away from it.
        way.randomDirection();
        if (way.dot(away) < 0) way.reflect(away);
        way.addScaledVector(away, 0.5).normalize().multiplyScalar(between(SPARK_SPEED));
        flight.speed.set([way.x, way.y, way.z], i * 3);
        flight.life[i] = between(SPARK_LIFE);
        flight.left[i] = flight.life[i];
        position.setXYZ(i, spot.x, spot.y, spot.z);
      }
    }

    const slow = Math.exp(-1.6 * dt);
    for (let i = 0; i < SPARK_SLOTS; i++) {
      if (flight.left[i] <= 0) continue;
      flight.left[i] -= dt;
      const at = i * 3;
      flight.speed[at] *= slow;
      flight.speed[at + 1] *= slow;
      flight.speed[at + 2] *= slow;
      position.setXYZ(
        i,
        position.getX(i) + flight.speed[at] * dt,
        position.getY(i) + flight.speed[at + 1] * dt,
        position.getZ(i) + flight.speed[at + 2] * dt,
      );
      shown.setX(i, Math.max(0, flight.left[i] / flight.life[i]));
    }
    position.needsUpdate = true;
    shown.needsUpdate = true;
  });

  return (
    <points
      geometry={sparks.geometry}
      material={sparks.material}
      frustumCulled={false}
      raycast={() => null}
    />
  );
}
