// src/galaxy/PetalPlanetBody.jsx
// A planet drawn as a ball of cherry blossom petals instead of a ball of
// round particles, with a few petals always drifting off it and fading. From
// far off the petals are too small to make out and show as dots; they take
// their shape as the camera closes in. Used for the planet whose page is the
// sakura garden (the Smart-Textile App).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createPetalTexture } from "../shared/petalTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  PARTICLE_BRIGHTNESS,
  PETAL_PLANET_DRIFT_REACH,
  PETAL_PLANET_DRIFT_TIME,
  PETAL_PLANET_DRIFTERS,
  PETAL_PLANET_PALE_COLOR,
  PETAL_PLANET_PETAL_SIZE,
  PETAL_PLANET_PETALS,
  PETAL_PLANET_TURN_SPEED,
} from "./tuning";

function buildBall(petal, color, radius) {
  const count = PETAL_PLANET_PETALS + PETAL_PLANET_DRIFTERS;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const pales = new Float32Array(count); // 0 = the planet's colour, 1 = the pale one
  const drifts = new Float32Array(count); // 1 for a petal that leaves the ball

  for (let i = 0; i < count; i++) {
    let x;
    let y;
    let z;

    if (i < PETAL_PLANET_PETALS) {
      // Evenly over the ball, as the ordinary planets' particles are.
      y = 1 - (i / (PETAL_PLANET_PETALS - 1)) * 2;
      const ring = Math.sqrt(1 - y * y);
      const around = i * 2.39996323;
      x = Math.cos(around) * ring;
      z = Math.sin(around) * ring;
    } else {
      // A drifter starts anywhere on the ball.
      y = Math.random() * 2 - 1;
      const ring = Math.sqrt(1 - y * y);
      const around = Math.random() * Math.PI * 2;
      x = Math.cos(around) * ring;
      z = Math.sin(around) * ring;
      drifts[i] = 1;
    }

    positions[i * 3] = x * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = z * radius;

    sizes[i] = PETAL_PLANET_PETAL_SIZE * (0.75 + Math.random() * 0.5);
    phases[i] = Math.random();
    pales[i] = Math.random() ** 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aPale", new THREE.BufferAttribute(pales, 1));
  geometry.setAttribute("aDrift", new THREE.BufferAttribute(drifts, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPetal: { value: petal },
      uReach: { value: PETAL_PLANET_DRIFT_REACH },
      uDriftTime: { value: PETAL_PLANET_DRIFT_TIME },
      uColor: {
        value: new THREE.Color(color).multiplyScalar(PARTICLE_BRIGHTNESS),
      },
      uPale: {
        value: new THREE.Color(PETAL_PLANET_PALE_COLOR).multiplyScalar(
          PARTICLE_BRIGHTNESS,
        ),
      },
    },
    vertexShader: /* glsl */ `
      attribute float aSize, aPhase, aPale, aDrift;
      uniform float uTime, uReach, uDriftTime;
      varying float vAngle, vGlow, vPale, vPixels;

      void main() {
        vec3 spot = position;
        float glow = 1.0;

        if (aDrift > 0.5) {
          // It lifts off the ball, drifts outward on a wavering path and
          // fades, then starts again from where it began.
          float life = fract(uTime / (uDriftTime * (0.7 + 0.6 * aPhase)) + aPhase * 7.0);
          vec3 outward = normalize(position);
          vec3 sideways = normalize(cross(outward, vec3(0.3, 1.0, 0.2)));
          spot += outward * length(position) * uReach * life;
          spot += sideways * sin(life * 5.0 + aPhase * 6.283) * length(position) * 0.12 * life;
          glow = smoothstep(0.0, 0.12, life) * (1.0 - life);
        }

        // The far side of the ball is dimmer, so the near side reads.
        float facing = normalize(normalMatrix * spot).z;
        vGlow = glow * mix(0.3, 1.0, smoothstep(-0.2, 0.3, facing));
        vPale = aPale;
        // Each petal lies at its own angle, and turns slowly.
        vAngle = aPhase * 6.283 + uTime * (aPhase - 0.5) * 0.8;

        vec4 mv = modelViewMatrix * vec4(spot, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        vPixels = aSize * (220.0 * grown / -mv.z);
        gl_PointSize = vPixels;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uPetal;
      uniform vec3 uColor, uPale;
      varying float vAngle, vGlow, vPale, vPixels;

      void main() {
        // The petal texture, turned to this petal's angle.
        vec2 fromCentre = gl_PointCoord - 0.5;
        float c = cos(vAngle), s = sin(vAngle);
        vec2 uv = vec2(c * fromCentre.x - s * fromCentre.y, s * fromCentre.x + c * fromCentre.y) + 0.5;
        vec4 petal = texture2D(uPetal, uv);

        // Too small to make out, a petal would all but vanish, so from far
        // off a soft dot is drawn instead.
        float shaped = smoothstep(5.0, 11.0, vPixels);
        float speck = 1.0 - smoothstep(0.1, 0.5, length(fromCentre));
        float cover = mix(speck, petal.a, shaped);
        vec3 color = mix(uColor, uPale, vPale) * mix(vec3(1.0), petal.rgb, shaped);

        gl_FragColor = vec4(color * vGlow, cover);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {string} props.color - the planet's colour
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function PetalPlanetBody({ color, radius, handlers }) {
  const ref = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const petal = useMemo(() => createPetalTexture(), []);
  const { geometry, material } = useMemo(
    () => buildBall(petal, color, radius),
    [petal, color, radius],
  );

  useEffect(() => () => petal.dispose(), [petal]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock }) => {
    if (still) return;
    material.uniforms.uTime.value = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * PETAL_PLANET_TURN_SPEED;
      ref.current.rotation.x = clock.elapsedTime * PETAL_PLANET_TURN_SPEED * 0.33;
    }
  });

  return (
    <>
      <points
        ref={ref}
        geometry={geometry}
        material={material}
        frustumCulled={false}
      />

      {/* The petals are too fine to click, so this unseen ball takes the
          pointer for them. */}
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
