// src/galaxy/PulsePlanetBody.jsx
// A planet drawn as a volleyball with a pulse instead of a ball of
// particles: a dark ball with its seams glowing in the planet's colour, which
// swells in two quick beats and rests, as a heart does, with a heartbeat
// trace circling it as a ring. Used for the planet whose page is the court
// where athletes' vitals are read (the Coaching Dashboard).
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { VOLLEYBALL_GLSL } from "../shared/volleyballSeams";
import { prefersReducedMotion } from "../shared/warp";
import {
  PARTICLE_BRIGHTNESS,
  PULSE_PLANET_BALL_COLOR,
  PULSE_PLANET_BPM,
  PULSE_PLANET_HALO_BRIGHTNESS,
  PULSE_PLANET_HALO_REACH,
  PULSE_PLANET_RIM,
  PULSE_PLANET_RING_BEATS,
  PULSE_PLANET_RING_COLOR,
  PULSE_PLANET_RING_HEIGHT,
  PULSE_PLANET_RING_POINTS,
  PULSE_PLANET_RING_REACH,
  PULSE_PLANET_RING_SIZE,
  PULSE_PLANET_RING_SPEED,
  PULSE_PLANET_SEAM_BRIGHTNESS,
  PULSE_PLANET_SEAM_WIDTH,
  PULSE_PLANET_SWELL,
  PULSE_PLANET_TURN_SPEED,
} from "./tuning";

const TAU = Math.PI * 2;

function bump(p, centre, width) {
  return Math.exp(-(((p - centre) / width) ** 2));
}

/** One heartbeat as a monitor draws it, for p from 0 to 1. The shader has the same. */
function beatShape(p) {
  return (
    0.13 * bump(p, 0.12, 0.03) -
    0.16 * bump(p, 0.208, 0.013) +
    bump(p, 0.24, 0.018) -
    0.3 * bump(p, 0.275, 0.015) +
    0.26 * bump(p, 0.46, 0.055)
  );
}

/** How hard the planet is beating a share `p` of the way through a beat. */
function beatStrength(p) {
  return Math.max(bump(p, 0.1, 0.05), 0.55 * bump(p, 0.36, 0.06));
}

const SHELL_VERTEX = /* glsl */ `
  varying vec3 vPlace, vNormal, vToCamera;

  void main() {
    vPlace = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vToCamera = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

/** The dark ball: seams in the planet's colour, and a light along its edge. */
function buildBall(color) {
  const tint = new THREE.Color(color).multiplyScalar(PARTICLE_BRIGHTNESS);
  return new THREE.ShaderMaterial({
    uniforms: {
      uBall: { value: new THREE.Color(PULSE_PLANET_BALL_COLOR) },
      uSeam: { value: tint.clone().multiplyScalar(PULSE_PLANET_SEAM_BRIGHTNESS) },
      uRim: { value: tint.clone().multiplyScalar(PULSE_PLANET_RIM) },
      uWidth: { value: PULSE_PLANET_SEAM_WIDTH },
      uBeat: { value: 0 },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uBall, uSeam, uRim;
      uniform float uWidth, uBeat;
      varying vec3 vPlace, vNormal, vToCamera;

      ${VOLLEYBALL_GLSL}

      void main() {
        float seam = volleyballSeam(normalize(vPlace), uWidth);
        // Clamped at both ends: a hair over 1 would make the power below
        // not a number.
        float facing = clamp(dot(normalize(vNormal), normalize(vToCamera)), 0.0, 1.0);
        float rim = pow(1.0 - facing, 2.4);
        // The seams brighten with each beat.
        vec3 color = uBall + uSeam * seam * (0.6 + 0.9 * uBeat) + uRim * rim;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/** The glow round the ball: brightest against its edge, gone at its own. */
function buildHalo(color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color(color).multiplyScalar(
          PARTICLE_BRIGHTNESS * PULSE_PLANET_HALO_BRIGHTNESS,
        ),
      },
      // How steeply the far side of the halo faces away where it meets the
      // ball's edge, which is where the glow is at its full strength.
      uEdge: { value: Math.sqrt(1 - (1 / PULSE_PLANET_HALO_REACH) ** 2) },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uEdge;
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        // The inside of the halo's far half is what is seen.
        float away = max(-dot(normalize(vNormal), normalize(vToCamera)), 0.0);
        float glow = pow(clamp(away / uEdge, 0.0, 1.0), 2.2);
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/**
 * The ring: points along a heartbeat trace bent into a circle. They are
 * spaced evenly along the line itself, not round the circle, so the steep
 * spike of each beat has as many points as the flat between beats.
 */
function buildRing(texture, radius) {
  const out = radius * PULSE_PLANET_RING_REACH;
  const high = radius * PULSE_PLANET_RING_HEIGHT;

  // Walk the line in small steps, noting how long it is so far.
  const STEPS = 6000;
  const lengths = [0];
  let last = null;
  for (let i = 0; i <= STEPS; i++) {
    const lap = i / STEPS;
    const here = [lap * TAU * out, beatShape((lap * PULSE_PLANET_RING_BEATS) % 1) * high];
    if (last) lengths.push(lengths[i - 1] + Math.hypot(here[0] - last[0], here[1] - last[1]));
    last = here;
  }
  const whole = lengths[STEPS];

  const laps = new Float32Array(PULSE_PLANET_RING_POINTS);
  let step = 0;
  for (let i = 0; i < PULSE_PLANET_RING_POINTS; i++) {
    const wanted = (i / PULSE_PLANET_RING_POINTS) * whole;
    while (step < STEPS && lengths[step + 1] < wanted) step++;
    laps[i] = step / STEPS;
  }

  const geometry = new THREE.BufferGeometry();
  // The shader works out where each point is; three still wants positions.
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(PULSE_PLANET_RING_POINTS * 3), 3),
  );
  geometry.setAttribute("aLap", new THREE.BufferAttribute(laps, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: texture },
      uColor: {
        value: new THREE.Color(PULSE_PLANET_RING_COLOR).multiplyScalar(PARTICLE_BRIGHTNESS),
      },
      uOut: { value: out },
      uHigh: { value: high },
      uBeats: { value: PULSE_PLANET_RING_BEATS },
      uSpeed: { value: PULSE_PLANET_RING_SPEED },
      uSize: { value: PULSE_PLANET_RING_SIZE },
    },
    vertexShader: /* glsl */ `
      attribute float aLap;
      uniform float uTime, uOut, uHigh, uBeats, uSpeed, uSize;
      uniform vec3 uColor;
      varying vec3 vColor;

      float bump(float p, float centre, float width) {
        float off = (p - centre) / width;
        return exp(-off * off);
      }

      // One heartbeat, for p from 0 to 1.
      float beatShape(float p) {
        return 0.13 * bump(p, 0.12, 0.03)
          - 0.16 * bump(p, 0.208, 0.013)
          + bump(p, 0.24, 0.018)
          - 0.3 * bump(p, 0.275, 0.015)
          + 0.26 * bump(p, 0.46, 0.055);
      }

      void main() {
        float round = aLap * 6.2831853;
        vec3 place = vec3(
          cos(round) * uOut,
          beatShape(fract(aLap * uBeats)) * uHigh,
          sin(round) * uOut
        );

        // A bright head goes round the ring, and the trace fades behind it.
        float behind = fract(uTime * uSpeed - aLap);
        float fresh = pow(1.0 - behind, 5.0);
        vColor = uColor * (0.3 + 1.5 * fresh);

        vec4 mv = modelViewMatrix * vec4(place, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        gl_PointSize = uSize * (0.8 + 0.8 * pow(1.0 - behind, 9.0)) * (220.0 * grown / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      varying vec3 vColor;

      void main() {
        vec4 speck = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(vColor * speck.rgb, speck.a);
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
export default function PulsePlanetBody({ color, radius, handlers }) {
  const body = useRef();
  const spin = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const texture = useMemo(() => createStarTexture(), []);
  const ball = useMemo(() => buildBall(color), [color]);
  const halo = useMemo(() => buildHalo(color), [color]);
  const ring = useMemo(() => buildRing(texture, radius), [texture, radius]);

  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => () => ball.dispose(), [ball]);
  useEffect(() => () => halo.dispose(), [halo]);
  useEffect(
    () => () => {
      ring.geometry.dispose();
      ring.material.dispose();
    },
    [ring],
  );

  useFrame(({ clock }) => {
    if (still) return;
    const time = clock.elapsedTime;
    const beat = beatStrength((time * PULSE_PLANET_BPM / 60) % 1);

    ball.uniforms.uBeat.value = beat;
    ring.material.uniforms.uTime.value = time;
    if (body.current) body.current.scale.setScalar(1 + PULSE_PLANET_SWELL * beat);
    if (spin.current) {
      spin.current.rotation.y = time * PULSE_PLANET_TURN_SPEED;
      spin.current.rotation.x = time * PULSE_PLANET_TURN_SPEED * 0.4;
    }
  });

  return (
    <group ref={body}>
      {/* The ball takes the pointer for the whole body. */}
      <group ref={spin}>
        <mesh material={ball} {...handlers}>
          <sphereGeometry args={[radius, 48, 32]} />
        </mesh>
      </group>
      <mesh material={halo} raycast={() => null}>
        <sphereGeometry args={[radius * PULSE_PLANET_HALO_REACH, 48, 32]} />
      </mesh>

      {/* The trace circles it, leaning, as a ring does. */}
      <group rotation={[0.42, 0, 0.3]}>
        <points
          geometry={ring.geometry}
          material={ring.material}
          frustumCulled={false}
          raycast={() => null}
        />
      </group>
    </group>
  );
}
