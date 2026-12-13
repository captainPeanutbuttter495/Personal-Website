// src/galaxy/KaleidoscopePlanetBody.jsx
// A planet drawn as a kaleidoscope: a ball of particles whose colours are a
// pattern folded into mirrored wedges round its axis, so every wedge is the
// reflection of the one beside it. The pattern flows and the colours run
// through the spectrum without stopping. A faint rainbow ring turns round
// it. Used for the planet whose page is an acid trip (COMP 484).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  KALEIDOSCOPE_PLANET_COLOUR_SPEED,
  KALEIDOSCOPE_PLANET_FLOW_SPEED,
  KALEIDOSCOPE_PLANET_FOLDS,
  KALEIDOSCOPE_PLANET_HALO_BRIGHTNESS,
  KALEIDOSCOPE_PLANET_HALO_PARTICLES,
  KALEIDOSCOPE_PLANET_HALO_REACH,
  KALEIDOSCOPE_PLANET_HALO_TILT,
  KALEIDOSCOPE_PLANET_PARTICLES,
  KALEIDOSCOPE_PLANET_PARTICLE_SIZE,
  KALEIDOSCOPE_PLANET_TURN_SPEED,
  PARTICLE_BRIGHTNESS,
} from "./tuning";

// The moment shown when nothing may move (reduced motion).
const STILL_TIME = 12;

const VERTEX = /* glsl */ `
  attribute float aSize, aPhase, aRing; // aRing is 1 for the ring's particles
  uniform float uTime, uFolds, uFlow, uCycle, uBright, uRingBright;
  varying vec3 vColor;

  const float TURN = 6.28318531;

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(TURN * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec3 n = normalize(position);
    float around = atan(n.z, n.x); // the way round the axis
    float up = asin(clamp(n.y, -1.0, 1.0)); // from pole to pole

    // Every wedge folded onto the first, and every other one flipped.
    float wedge = 3.14159265 / uFolds;
    float a = abs(mod(around, 2.0 * wedge) - wedge) / wedge;

    // Two sets of bands crossing each other, one flowing up the ball and
    // one down: where they meet, they make the shapes.
    float flow = uTime * uFlow;
    float bands = 0.5 + 0.5 * sin(TURN * (a * 1.5 + up * 1.3 - flow));
    float weave = 0.5 + 0.5 * sin(TURN * (a * 2.5 - up * 2.1 + flow * 0.6));
    float shape = 0.18 + 1.0 * bands * weave;

    vec3 ball = spectrum(a * 0.45 + up * 0.3 + uTime * uCycle) * shape;
    // The far side of the ball is dimmer, so the near side reads.
    float facing = normalize(normalMatrix * position).z;
    ball *= mix(0.3, 1.0, smoothstep(-0.2, 0.3, facing));

    vec3 ring = spectrum(around / TURN + uTime * uCycle * 2.0) * uRingBright;
    vColor = mix(ball, ring, aRing) * uBright;

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // A body drawn large and far off (in the About Me page's sky)
    // keeps its look: its points grow with it.
    float grown = length(modelMatrix[0].xyz);
    float twinkle = sin(uTime * 1.1 + aPhase * TURN) * 0.3 + 1.0;
    gl_PointSize = aSize * twinkle * (220.0 * grown / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  varying vec3 vColor;

  void main() {
    vec4 t = texture2D(uTexture, gl_PointCoord);
    gl_FragColor = vec4(vColor * t.rgb, t.a);
  }
`;

function buildBall(texture, radius) {
  const count =
    KALEIDOSCOPE_PLANET_PARTICLES + KALEIDOSCOPE_PLANET_HALO_PARTICLES;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const rings = new Float32Array(count);

  // The ball: particles spread evenly over a sphere.
  for (let i = 0; i < KALEIDOSCOPE_PLANET_PARTICLES; i++) {
    const y = 1 - (i / (KALEIDOSCOPE_PLANET_PARTICLES - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = i * 2.39996323;
    positions[i * 3] = Math.cos(t) * r * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(t) * r * radius;
    sizes[i] = KALEIDOSCOPE_PLANET_PARTICLE_SIZE * (0.75 + Math.random() * 0.5);
    phases[i] = Math.random();
  }

  // The ring: a flat band round it, leaning over.
  const [near, far] = KALEIDOSCOPE_PLANET_HALO_REACH;
  const lean = new THREE.Euler(KALEIDOSCOPE_PLANET_HALO_TILT, 0, 0);
  const point = new THREE.Vector3();
  for (let i = KALEIDOSCOPE_PLANET_PARTICLES; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const reach = radius * (near + Math.random() * (far - near));
    point
      .set(Math.cos(angle) * reach, (Math.random() - 0.5) * 0.3, Math.sin(angle) * reach)
      .applyEuler(lean);
    positions[i * 3] = point.x;
    positions[i * 3 + 1] = point.y;
    positions[i * 3 + 2] = point.z;
    sizes[i] = KALEIDOSCOPE_PLANET_PARTICLE_SIZE * (0.4 + Math.random() * 0.4);
    phases[i] = Math.random();
    rings[i] = 1;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aRing", new THREE.BufferAttribute(rings, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: STILL_TIME },
      uTexture: { value: texture },
      uFolds: { value: KALEIDOSCOPE_PLANET_FOLDS },
      uFlow: { value: KALEIDOSCOPE_PLANET_FLOW_SPEED },
      uCycle: { value: KALEIDOSCOPE_PLANET_COLOUR_SPEED },
      uBright: { value: PARTICLE_BRIGHTNESS },
      uRingBright: { value: KALEIDOSCOPE_PLANET_HALO_BRIGHTNESS },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/**
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function KaleidoscopePlanetBody({ radius, handlers }) {
  const ref = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const texture = useMemo(() => createStarTexture(), []);
  const { geometry, material } = useMemo(
    () => buildBall(texture, radius),
    [texture, radius],
  );

  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock }) => {
    if (still) return;
    material.uniforms.uTime.value = STILL_TIME + clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y =
        clock.elapsedTime * KALEIDOSCOPE_PLANET_TURN_SPEED;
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

      {/* The particles are too fine to click, so this unseen ball takes
          the pointer for them. */}
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
