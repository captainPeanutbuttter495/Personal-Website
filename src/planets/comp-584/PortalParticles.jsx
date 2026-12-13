// src/planets/comp-584/PortalParticles.jsx
// The small purple squares that drift about in the End, rising slowly round
// the island.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import {
  PARTICLE_BOTTOM,
  PARTICLE_COLOR_A,
  PARTICLE_COLOR_B,
  PARTICLE_COUNT,
  PARTICLE_RADIUS,
  PARTICLE_RISE_SPEED,
  PARTICLE_SIZE,
  PARTICLE_TOP,
} from "./tuning";

function buildParticles() {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const speeds = new Float32Array(PARTICLE_COUNT);
  const phases = new Float32Array(PARTICLE_COUNT);

  const from = new THREE.Color(PARTICLE_COLOR_A);
  const to = new THREE.Color(PARTICLE_COLOR_B);
  const color = new THREE.Color();

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Evenly spread over a disc, at any height.
    const radius = Math.sqrt(Math.random()) * PARTICLE_RADIUS;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] =
      PARTICLE_BOTTOM + Math.random() * (PARTICLE_TOP - PARTICLE_BOTTOM);
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    color.copy(from).lerp(to, Math.random());
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    sizes[i] = PARTICLE_SIZE * (0.6 + Math.random() * 0.8);
    speeds[i] = PARTICLE_RISE_SPEED * (0.3 + Math.random() * 0.7);
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBottom: { value: PARTICLE_BOTTOM },
      uTop: { value: PARTICLE_TOP },
      // Pixels that one world unit covers at a distance of 1; set each frame.
      uPixelsPerUnit: { value: 1000 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize, aSpeed, aPhase;
      uniform float uTime, uBottom, uTop, uPixelsPerUnit;
      varying vec3 vColor;
      varying float vFade;

      void main() {
        // Rise, and start again from the bottom on reaching the top.
        float span = uTop - uBottom;
        float lift = mod(position.y - uBottom + uTime * aSpeed, span);
        float sway = aPhase * 6.283;
        vec3 p = vec3(
          position.x + sin(uTime * 0.4 + sway) * 0.6,
          uBottom + lift,
          position.z + cos(uTime * 0.33 + sway) * 0.6
        );

        // Fades in at the bottom and out at the top, so none pops.
        float height = lift / span;
        vFade = smoothstep(0.0, 0.12, height) * smoothstep(1.0, 0.8, height);
        vColor = aColor;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * uPixelsPerUnit / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    // No texture: a point is a square, which is the look wanted here.
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vFade;

      void main() {
        gl_FragColor = vec4(vColor, vFade);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {boolean} props.still - hold them still (reduced motion)
 */
export default function PortalParticles({ still = false }) {
  const { geometry, material } = useMemo(() => buildParticles(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ camera, clock, gl }) => {
    const { uniforms } = material;
    if (!still) uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPixelsPerUnit.value =
      gl.domElement.height /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
