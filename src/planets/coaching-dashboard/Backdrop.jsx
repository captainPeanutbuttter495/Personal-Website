// src/planets/coaching-dashboard/Backdrop.jsx
// What stands behind the court: tiers of empty seats as dim dots, rising
// into the dark on the far side and at both ends, and a few faint stars
// over them. The camera's own side is left open.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { shared } from "./shared";
import {
  COLORS,
  HAZE_OPACITY,
  SEAT_COUNT,
  SEAT_COUNT_LOW,
  SEAT_OPACITY,
  STAR_COUNT,
  STAR_COUNT_LOW,
} from "./tuning";

const TIERS = 14;
const SEAT_GAP = 0.62; // from one seat to the next
const TIER_DEPTH = 0.95;
const TIER_RISE = 0.62;
const FAR_SIDE = 13.5; // where the first tier stands, across the court
const ENDS = 16.5; // and along it
const AISLE_EVERY = 6.5;
const STAR_DISTANCE = 420;

function buildSeats(count) {
  const all = [];
  for (let tier = 0; tier < TIERS; tier++) {
    const back = tier * TIER_DEPTH;
    const y = 1.2 + tier * TIER_RISE;

    // The far side, with an aisle every so often.
    for (let x = -ENDS - back; x <= ENDS + back; x += SEAT_GAP) {
      if ((x + 60) % AISLE_EVERY < 0.8) continue;
      all.push(x, y, -FAR_SIDE - back);
    }
    // Both ends.
    for (let z = -FAR_SIDE - back; z <= 5; z += SEAT_GAP) {
      if ((z + 60) % AISLE_EVERY < 0.8) continue;
      all.push(-ENDS - back, y, z, ENDS + back, y, z);
    }
  }

  // Only some of the seats are drawn, so the stands look patchy, not ruled.
  const seats = all.length / 3;
  const kept = Math.min(count, seats);
  const order = Array.from({ length: seats }, (_, i) => i).sort(() => Math.random() - 0.5);
  const positions = new Float32Array(kept * 3);
  const looks = new Float32Array(kept * 2); // size in metres, brightness
  for (let i = 0; i < kept; i++) {
    positions.set(all.slice(order[i] * 3, order[i] * 3 + 3), i * 3);
    looks[i * 2] = 0.16;
    looks[i * 2 + 1] = 0.35 + Math.random() * 0.65;
  }
  return { positions, looks };
}

function buildStars(count) {
  const positions = new Float32Array(count * 3);
  const looks = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    // Over the far side and the ends, above the top of the stands.
    const height = 0.14 + Math.random() * 0.8;
    const ring = Math.sqrt(1 - height * height);
    const round = Math.PI * (1.05 + Math.random() * 0.9); // the far half of the sky
    positions[i * 3] = Math.cos(round) * ring * STAR_DISTANCE;
    positions[i * 3 + 1] = height * STAR_DISTANCE;
    positions[i * 3 + 2] = Math.sin(round) * ring * STAR_DISTANCE;
    looks[i * 2] = 1.1 + Math.random() * 1.4;
    looks[i * 2 + 1] = 0.25 + Math.random() * 0.55;
  }
  return { positions, looks };
}

function buildPoints({ positions, looks }, color, opacity) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aLook", new THREE.BufferAttribute(looks, 2));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aLook;
      uniform float uPixels;
      varying float vBright;

      void main() {
        vBright = aLook.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max(aLook.x * uPixels / -mv.z, 1.2);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vBright;

      void main() {
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.25, 0.5, edge);
        gl_FragColor = vec4(uColor * vBright * uOpacity * disc, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/** The glow low in the dark behind the stands: teal at one end, indigo at the other. */
function buildHaze() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLeft: { value: new THREE.Color(COLORS.teal) },
      uRight: { value: new THREE.Color(COLORS.deepSleep) },
      uOpacity: { value: HAZE_OPACITY },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uLeft, uRight;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        // Strongest along the bottom, gone by the top and toward each end.
        // Clamped: along the plane's edges the anti-aliasing reads vUv a
        // little outside 0 to 1, and a negative number raised to a power is
        // not a number at all, which the bloom then spreads over the screen.
        float low = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 2.4);
        float middle = 1.0 - smoothstep(0.2, 0.5, abs(vUv.x - 0.5));
        vec3 color = mix(uLeft, uRight, smoothstep(0.25, 0.75, vUv.x));
        gl_FragColor = vec4(color * low * middle * uOpacity, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/** @param {boolean} props.low - true on a small or struggling screen */
export default function Backdrop({ low }) {
  const seats = useMemo(
    () => buildPoints(buildSeats(low ? SEAT_COUNT_LOW : SEAT_COUNT), COLORS.slate, SEAT_OPACITY),
    [low],
  );
  // A star's size is in metres like a seat's: seen from this far off, a few
  // metres across comes out as a pixel or two.
  const stars = useMemo(
    () => buildPoints(buildStars(low ? STAR_COUNT_LOW : STAR_COUNT), COLORS.ice, 0.5),
    [low],
  );

  const haze = useMemo(() => buildHaze(), []);
  useEffect(() => () => haze.dispose(), [haze]);

  useEffect(
    () => () => {
      seats.geometry.dispose();
      seats.material.dispose();
    },
    [seats],
  );
  useEffect(
    () => () => {
      stars.geometry.dispose();
      stars.material.dispose();
    },
    [stars],
  );

  return (
    <>
      <mesh position={[0, 7, -34]} material={haze} raycast={() => null}>
        <planeGeometry args={[130, 30]} />
      </mesh>
      <points
        geometry={seats.geometry}
        material={seats.material}
        frustumCulled={false}
        raycast={() => null}
      />
      <points
        geometry={stars.geometry}
        material={stars.material}
        frustumCulled={false}
        raycast={() => null}
      />
    </>
  );
}
