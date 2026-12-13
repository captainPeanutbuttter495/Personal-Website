// src/planets/about-me/SeaGlow.jsx
// The light in the water: each ring in `rings` (see rings.js) spreads out
// over the sea as a band of blue specks, the way the sea glows at night
// where it is stirred.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { UNMIRRORED } from "./layers";
import { RING_SLOTS } from "./rings";
import {
  GLOW_CLICK_REACH,
  GLOW_COLOR,
  GLOW_LIFE,
  GLOW_REACH,
  GLOW_SPARKLE_SIZE,
  GLOW_STRENGTH,
  GLOW_WIDTH,
} from "./tuning";

const LYING_FLAT = [-Math.PI / 2, 0, 0];
// Covers everywhere a ring can get to.
const GLOW_SIZE = (GLOW_CLICK_REACH + GLOW_REACH * 4) * 2;
const noPointer = () => null;

function buildGlow() {
  const geometry = new THREE.PlaneGeometry(GLOW_SIZE, GLOW_SIZE);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      // x, z, when it started, size
      uRings: {
        value: Array.from({ length: RING_SLOTS }, () => new THREE.Vector4(0, 0, -1000, 1)),
      },
      uDrift: {
        value: Array.from({ length: RING_SLOTS }, () => new THREE.Vector2()),
      },
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(GLOW_COLOR) },
      uStrength: { value: GLOW_STRENGTH },
      uReach: { value: GLOW_REACH },
      uLife: { value: GLOW_LIFE },
      uWidth: { value: GLOW_WIDTH },
      uSpeck: { value: GLOW_SPARKLE_SIZE },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec4 uRings[${RING_SLOTS}];
      uniform vec2 uDrift[${RING_SLOTS}];
      uniform vec3 uColor;
      uniform float uTime, uStrength, uReach, uLife, uWidth, uSpeck;
      varying vec3 vWorld;

      float scatter(vec2 cell) {
        return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        float glow = 0.0;

        for (int i = 0; i < ${RING_SLOTS}; i++) {
          vec4 ring = uRings[i];
          float age = uTime - ring.z;
          if (age < 0.0 || age > uLife) continue;

          vec2 centre = ring.xy + uDrift[i] * age;
          float away = distance(vWorld.xz, centre);

          // It sets out fast and slows as it spreads.
          float spread = (1.0 - exp(-2.2 * age / uLife)) / (1.0 - exp(-2.2));
          float radius = ring.w * uReach * spread;
          float width = uWidth * (1.0 + age);

          // Multiplied out, not raised to a power: a power of a negative
          // number is not a number, which the bloom would spread over the
          // whole picture.
          float off = (away - radius) / width;
          float band = exp(-off * off);
          // A fainter light is left behind the band.
          float wake = 0.22 * (1.0 - smoothstep(0.0, max(radius, 0.001), away));
          float left = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.5 * uLife, uLife, age));

          glow += (band + wake) * left;
        }

        // Not an even sheet of light: specks, some of them twinkling.
        float speck = scatter(floor(vWorld.xz / uSpeck));
        float twinkle = 0.5 + 0.5 * sin(uTime * (3.0 + speck * 5.0) + speck * 40.0);
        glow *= 0.5 + 1.3 * step(0.7, speck) * twinkle;

        gl_FragColor = vec4(uColor * uStrength * glow, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    // Drawn as if a little nearer than it is, so it never flickers into the
    // sea it lies on.
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  });

  return { geometry, material };
}

/**
 * @param {Object} props.rings - the rings alight (see rings.js)
 */
export default function SeaGlow({ rings }) {
  const glow = useMemo(() => buildGlow(), []);

  useEffect(
    () => () => {
      glow.geometry.dispose();
      glow.material.dispose();
    },
    [glow],
  );

  useFrame(({ clock }) => {
    const { uniforms } = glow.material;
    uniforms.uTime.value = clock.elapsedTime;

    rings.list.forEach((ring, i) => {
      uniforms.uRings.value[i].set(ring.x, ring.z, ring.born, ring.size);
      uniforms.uDrift.value[i].set(ring.driftX, ring.driftZ);
    });
  });

  return (
    <mesh
      geometry={glow.geometry}
      material={glow.material}
      rotation={LYING_FLAT}
      position={[0, 0.15, 0]}
      layers={UNMIRRORED}
      raycast={noPointer}
      frustumCulled={false}
    />
  );
}
