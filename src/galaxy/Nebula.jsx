// src/galaxy/Nebula.jsx
// Soft coloured gas clouds far behind the stars: one sky dome, painted by a
// noise shader. The dome rides along with the camera, so the clouds sit at
// infinity and never shift, clip or get closer.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { prefersReducedMotion } from "../shared/warp";
import {
  NEBULA_BRIGHTNESS,
  NEBULA_COLOR_A,
  NEBULA_COLOR_B,
  NEBULA_COLOR_C,
  NEBULA_COVERAGE,
  NEBULA_DRIFT_SPEED,
  NEBULA_OCTAVES,
  NEBULA_RADIUS,
  NEBULA_SCALE,
} from "./tuning";

// How fast the clouds churn in place, in noise units per second.
const CHURN_SPEED = 0.012;

const noRaycast = () => null;

export default function Nebula() {
  const ref = useRef();

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.SphereGeometry(NEBULA_RADIUS, 32, 16);

    const mat = new THREE.ShaderMaterial({
      defines: { OCTAVES: Math.max(1, Math.round(NEBULA_OCTAVES)) },
      uniforms: {
        uTime: { value: 0 },
        uBrightness: { value: NEBULA_BRIGHTNESS },
        uCoverage: { value: NEBULA_COVERAGE },
        uScale: { value: NEBULA_SCALE },
        uColorA: { value: new THREE.Color(NEBULA_COLOR_A) },
        uColorB: { value: new THREE.Color(NEBULA_COLOR_B) },
        uColorC: { value: new THREE.Color(NEBULA_COLOR_C) },
      },
      vertexShader: `
        varying vec3 vDir;
        void main(){
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime, uBrightness, uCoverage, uScale;
        uniform vec3 uColorA, uColorB, uColorC;
        varying vec3 vDir;

        float hash(vec3 p){
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise(vec3 x){
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z);
        }

        // Layered noise, scaled back to 0..1 whatever the octave count.
        float fbm(vec3 p){
          float value = 0.0;
          float amp = 0.5;
          float total = 0.0;
          for (int i = 0; i < OCTAVES; i++) {
            value += amp * noise(p);
            total += amp;
            p = p * 2.02 + vec3(13.1, 7.7, 3.3);
            amp *= 0.5;
          }
          return value / total;
        }

        void main(){
          // Sampling by direction, in 3D, leaves no seam and no pinch at the poles.
          vec3 p = normalize(vDir) * uScale;

          // Bend the lookup so the clouds come out wispy rather than blobby.
          vec3 bend = vec3(
            noise(p * 1.7 + vec3(0.0, 0.0, uTime)),
            noise(p * 1.7 + vec3(5.2, 1.3, 2.8)),
            noise(p * 1.7 + vec3(9.1, 4.7, 6.4) - uTime)
          ) - 0.5;
          float gas = fbm(p + bend * 1.4);

          // Most of the sky stays black; the gas gathers in patches.
          float density = smoothstep(uCoverage, uCoverage + 0.35, gas);

          // Broad regions of each colour.
          float tintAB = noise(p * 0.7 + vec3(31.4, 15.9, 26.5));
          float tintC = noise(p * 0.9 + vec3(2.7, 18.2, 8.1));
          vec3 color = mix(uColorA, uColorB, smoothstep(0.3, 0.7, tintAB));
          color = mix(color, uColorC, smoothstep(0.45, 0.8, tintC));

          vec3 rgb = color * density * uBrightness;

          // A little grain hides banding in the dark gradients.
          rgb += (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 255.0;

          gl_FragColor = vec4(max(rgb, 0.0), 1.0);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });

    return { geometry: geo, material: mat };
  }, []);

  const still = useMemo(() => prefersReducedMotion(), []);

  useFrame(({ camera, clock }) => {
    const dome = ref.current;
    if (!dome) return;

    dome.position.copy(camera.position);

    if (still) return;
    dome.rotation.y = clock.elapsedTime * NEBULA_DRIFT_SPEED;
    dome.material.uniforms.uTime.value = clock.elapsedTime * CHURN_SPEED;
  });

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      raycast={noRaycast}
      renderOrder={-10}
    />
  );
}
