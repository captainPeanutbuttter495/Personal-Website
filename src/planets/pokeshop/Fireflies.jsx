// src/planets/pokeshop/Fireflies.jsx
// The fireflies over the meadow: square points of light that wander round
// their own spots and blink on and off, and part round a berry as it lands
// and round the bell's ring of light as it passes.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { shared } from "./spriteMaterial";
import { groundAt, isOpenGround } from "./terrainShape";
import {
  FIREFLY_BRIGHTNESS,
  FIREFLY_COLOR,
  FIREFLY_COUNT,
  FIREFLY_COUNT_LOW,
  FIREFLY_DRIFT,
  FIREFLY_SHY,
  FIREFLY_SIZE,
  MEADOW_REACH,
  RING_WIDTH,
} from "./tuning";

const PUSH_TIME = 2.5; // seconds the fireflies stay parted round a berry

function build(count) {
  const random = seededRandom(97);
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    let x = 0;
    let z = 0;
    for (let tries = 0; tries < 20; tries++) {
      x = (random() * 2 - 1) * MEADOW_REACH.x;
      z = MEADOW_REACH.back + random() * (MEADOW_REACH.front - MEADOW_REACH.back);
      if (isOpenGround(x, z)) break;
    }
    positions[i * 3] = x;
    positions[i * 3 + 1] = groundAt(x, z) + 1 + random() * 3.5;
    positions[i * 3 + 2] = z;
    phases[i] = random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    defines: { RING_WIDTH: RING_WIDTH.toFixed(4) },
    uniforms: {
      uTime: shared.uTime,
      uRing: shared.uRing,
      uPush: { value: new THREE.Vector3() }, // x, z and how strong
      uPixelRatio: { value: 1 },
      uSize: { value: FIREFLY_SIZE },
      uDrift: { value: FIREFLY_DRIFT },
      uShy: { value: FIREFLY_SHY },
      uColor: {
        value: new THREE.Color(FIREFLY_COLOR).multiplyScalar(FIREFLY_BRIGHTNESS),
      },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      uniform float uTime, uPixelRatio, uSize, uDrift, uShy;
      uniform vec3 uPush;
      uniform vec4 uRing;
      varying float vOn;

      void main() {
        float t = uTime * (0.25 + aPhase * 0.3) + aPhase * 60.0;
        vec3 spot = position + uDrift * vec3(
          sin(t * 1.3) + 0.5 * sin(t * 2.9),
          0.5 * sin(t * 1.7),
          cos(t * 1.1) + 0.5 * cos(t * 2.3)
        );

        // Away from the berry that has just landed.
        vec2 fromBerry = spot.xz - uPush.xy;
        float near = 1.0 - smoothstep(0.0, uShy, length(fromBerry));
        spot.xz += normalize(fromBerry + 0.0001) * near * uPush.z * uShy;
        spot.y += near * uPush.z * 1.5;

        // Lifted and carried outward by the bell's ring as it passes.
        vec2 fromBell = spot.xz - uRing.xy;
        float wave = exp(-pow((length(fromBell) - uRing.z) / (RING_WIDTH * 1.5), 2.0)) * uRing.w;
        spot.xz += normalize(fromBell + 0.0001) * wave * 2.0;
        spot.y += wave * 2.5;

        // On and off, never fading: each to its own beat.
        vOn = step(0.35, sin(uTime * (1.2 + aPhase * 1.6) + aPhase * 40.0)) + wave;

        gl_PointSize = uSize * uPixelRatio;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(spot, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vOn;

      void main() {
        if (vOn < 0.5) discard;
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });

  return { geometry, material };
}

/**
 * @param {Object} props.meadow - see meadowState.js
 * @param {boolean} props.low - fewer of them, for small screens and slow machines
 */
export default function Fireflies({ meadow, low = false }) {
  const { geometry, material } = useMemo(
    () => build(low ? FIREFLY_COUNT_LOW : FIREFLY_COUNT),
    [low],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ gl }) => {
    const { push, time } = meadow;
    const age = time - push.at;
    // They spring apart at once and drift back.
    material.uniforms.uPush.value.set(
      push.x,
      push.z,
      age < PUSH_TIME ? (1 - age / PUSH_TIME) ** 2 : 0,
    );
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
