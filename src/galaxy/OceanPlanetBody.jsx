// src/galaxy/OceanPlanetBody.jsx
// A planet drawn as a world of water: a ball of particles in the blues of a
// deep and a shallow sea, with bands of white cloud drifting over it, a
// glint where the light catches the water, and a thin shell of air glowing
// round it. Used for the planet whose page is the home world (About Me).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  OCEAN_PLANET_AIR_BRIGHTNESS,
  OCEAN_PLANET_AIR_COLOR,
  OCEAN_PLANET_AIR_PARTICLES,
  OCEAN_PLANET_AIR_REACH,
  OCEAN_PLANET_CLOUD_COLOR,
  OCEAN_PLANET_CLOUD_COVER,
  OCEAN_PLANET_CLOUD_SPEED,
  OCEAN_PLANET_DEEP_COLOR,
  OCEAN_PLANET_GLINT,
  OCEAN_PLANET_PARTICLES,
  OCEAN_PLANET_PARTICLE_SIZE,
  OCEAN_PLANET_TURN_SPEED,
  PARTICLE_BRIGHTNESS,
} from "./tuning";

// The moment shown when nothing may move (reduced motion).
const STILL_TIME = 20;

const VERTEX = /* glsl */ `
  attribute float aSize, aPhase, aAir; // aAir is 1 for the shell of air's particles
  uniform float uTime, uFlow, uCover, uGlint, uBright, uAirBright;
  uniform vec3 uDeep, uShallow, uCloud, uAir;
  varying vec3 vColor;

  const float TURN = 6.28318531;

  void main() {
    vec3 n = normalize(position);
    float around = atan(n.z, n.x); // the way round the axis
    float up = asin(clamp(n.y, -1.0, 1.0)); // from pole to pole

    // The sea: deep water, with paler shallows here and there.
    float shallows = 0.5 + 0.5 * sin(around * 3.0 + up * 4.0 + 1.7) * sin(up * 6.0 - around * 2.0);
    vec3 sea = mix(uDeep, uShallow, shallows * shallows);

    // The clouds: bands that follow the lines of latitude, bent into swirls
    // and broken into puffs, all sliding slowly round the planet.
    float flow = uTime * uFlow;
    float bands = sin(up * 7.0 + 1.3 * sin(around * 2.0 + flow) + flow * 0.7);
    float puffs = sin(around * 5.0 - flow * 1.6 + up * 3.0) * sin(up * 11.0 + around * 3.0);
    float cloud = smoothstep(1.0 - uCover, 1.25 - uCover, 0.6 * bands + 0.5 * puffs + 0.45);
    // White at the poles too.
    cloud = max(cloud, smoothstep(1.15, 1.4, abs(up)));

    vec3 ball = mix(sea, uCloud, cloud);

    // Where the light catches the water. It stays put as the planet turns.
    vec3 facingWay = normalize(normalMatrix * n);
    float glint = pow(max(dot(facingWay, normalize(vec3(0.45, 0.5, 0.74))), 0.0), 26.0);
    ball += vec3(1.0) * glint * uGlint * (1.0 - cloud);

    // The far side of the ball is dimmer, so the near side reads.
    ball *= mix(0.3, 1.0, smoothstep(-0.2, 0.3, facingWay.z));

    // The air shows most round the edge of the ball, where there is the
    // most of it to look through.
    vec3 air = uAir * uAirBright * (1.0 - 0.6 * abs(facingWay.z));

    vColor = mix(ball, air, aAir) * uBright;

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // A body drawn large and far off keeps its look: its points grow with it.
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

function buildBall(texture, color, radius) {
  const count = OCEAN_PLANET_PARTICLES + OCEAN_PLANET_AIR_PARTICLES;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const airs = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const air = i >= OCEAN_PLANET_PARTICLES;
    const total = air ? OCEAN_PLANET_AIR_PARTICLES : OCEAN_PLANET_PARTICLES;
    const k = air ? i - OCEAN_PLANET_PARTICLES : i;

    // Spread evenly over a sphere: the ball itself, or the shell just
    // outside it.
    const y = 1 - (k / (total - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = k * 2.39996323;
    const [near, far] = OCEAN_PLANET_AIR_REACH;
    const out = radius * (air ? near + Math.random() * (far - near) : 1);

    positions[i * 3] = Math.cos(t) * r * out;
    positions[i * 3 + 1] = y * out;
    positions[i * 3 + 2] = Math.sin(t) * r * out;
    sizes[i] = OCEAN_PLANET_PARTICLE_SIZE * (air ? 0.45 : 0.75) * (1 + Math.random() * 0.6);
    phases[i] = Math.random();
    airs[i] = air ? 1 : 0;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aAir", new THREE.BufferAttribute(airs, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: STILL_TIME },
      uTexture: { value: texture },
      uFlow: { value: OCEAN_PLANET_CLOUD_SPEED },
      uCover: { value: OCEAN_PLANET_CLOUD_COVER },
      uGlint: { value: OCEAN_PLANET_GLINT },
      uBright: { value: PARTICLE_BRIGHTNESS },
      uAirBright: { value: OCEAN_PLANET_AIR_BRIGHTNESS },
      uDeep: { value: new THREE.Color(OCEAN_PLANET_DEEP_COLOR) },
      // The shallows are the planet's own colour.
      uShallow: { value: new THREE.Color(color) },
      uCloud: { value: new THREE.Color(OCEAN_PLANET_CLOUD_COLOR) },
      uAir: { value: new THREE.Color(OCEAN_PLANET_AIR_COLOR) },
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
 * @param {string} props.color - the planet's colour, used for the shallow sea
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function OceanPlanetBody({ color, radius, handlers }) {
  const ref = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const texture = useMemo(() => createStarTexture(), []);
  const { geometry, material } = useMemo(
    () => buildBall(texture, color, radius),
    [texture, color, radius],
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
      ref.current.rotation.y = clock.elapsedTime * OCEAN_PLANET_TURN_SPEED;
    }
  });

  return (
    <>
      {/* Leaning a little, as a planet's axis does. */}
      <group rotation={[0.2, 0, 0.3]}>
        <points
          ref={ref}
          geometry={geometry}
          material={material}
          frustumCulled={false}
        />
      </group>

      {/* The particles are too fine to click, so this unseen ball takes
          the pointer for them. */}
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[radius, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
