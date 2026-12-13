// src/planets/comp-484/ParticleSpiral.jsx
// The burst of rainbow particles at the heart of the page: the one thing
// that is there before the trip starts, and the thing the trip is done to.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { SPIRAL_FRAGMENT, SPIRAL_VERTEX } from "./spiralShader";
import {
  CAMERA_FOV,
  SPIRAL_CYCLE,
  SPIRAL_DEPTH,
  SPIRAL_LIGHTNESS,
  SPIRAL_MAX_PIXELS,
  SPIRAL_PARTICLES,
  SPIRAL_PARTICLES_LOW,
  SPIRAL_PARTICLE_SIZE,
  SPIRAL_PULSE,
  SPIRAL_RADIUS,
  SPIRAL_SATURATION,
  SPIRAL_SPIN,
  SPIRAL_TWIST,
} from "./tuning";

// The moment shown when nothing may move (reduced motion).
const STILL_TIME = 3.7;
// Turns a size in world units into pixels at distance 1, for a screen one
// pixel high.
const PIXELS_PER_UNIT =
  1 / (2 * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2));

function buildSpiral(count) {
  const random = seededRandom(484);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const offsets = new Float32Array(count);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    // Where the particle is headed: a point picked evenly over a sphere.
    const angle = random() * Math.PI * 2;
    const u = random() * 2 - 1;
    const ring = Math.sqrt(1 - u * u);
    positions[i * 3] = Math.cos(angle) * ring * SPIRAL_RADIUS;
    positions[i * 3 + 1] = Math.sin(angle) * ring * SPIRAL_RADIUS;
    positions[i * 3 + 2] = u * SPIRAL_RADIUS;

    // The whole rainbow, in the order the particles set out.
    color.setHSL(
      i / count,
      SPIRAL_SATURATION,
      SPIRAL_LIGHTNESS,
      THREE.SRGBColorSpace,
    );
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    offsets[i] = i / count;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 1));
  return geometry;
}

/**
 * @param {Object} props.trip - the trip's state; its clock drives the spiral
 * @param {boolean} props.low - draw half the particles
 */
export default function ParticleSpiral({ trip, low }) {
  const ref = useRef();
  const count = low ? SPIRAL_PARTICLES_LOW : SPIRAL_PARTICLES;

  const geometry = useMemo(() => buildSpiral(count), [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: STILL_TIME },
          uCycle: { value: SPIRAL_CYCLE },
          uTwist: { value: SPIRAL_TWIST },
          uPulse: { value: SPIRAL_PULSE },
          uDepth: { value: SPIRAL_DEPTH },
          uSize: { value: SPIRAL_PARTICLE_SIZE },
          uScale: { value: 1 },
          uMaxPixels: { value: SPIRAL_MAX_PIXELS },
        },
        vertexShader: SPIRAL_VERTEX,
        fragmentShader: SPIRAL_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
      }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ gl }) => {
    const now = STILL_TIME + trip.clock;
    material.uniforms.uTime.value = now;
    material.uniforms.uScale.value =
      gl.domElement.height * PIXELS_PER_UNIT;
    if (ref.current) ref.current.rotation.z = now * SPIRAL_SPIN;
  });

  return (
    <points
      ref={ref}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}
