// src/planets/smart-textile/Petals.jsx
// The loose petals: the ones always falling round the tree, the ones lying
// on the water, and the burst a gust throws off the crown. Every one is moved
// in its shader from a few numbers of its own, so nothing is worked out per
// petal per frame.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { UNMIRRORED } from "./layers";
import {
  PETAL_FRAGMENT,
  TURN_GLSL,
  createPetalGeometry,
} from "./petalShader";
import {
  BLOSSOM_CLUSTER_RADIUS,
  FLOATING_AREA,
  FLOATING_COUNT,
  FLOATING_DRIFT,
  FLOATING_SIZE,
  GUST_PETAL_LIFE,
  GUST_PETALS,
  GUST_SPEED,
  ISLAND_RADIUS,
  PETAL_AREA,
  PETAL_BRIGHTNESS,
  PETAL_CENTER,
  PETAL_COLORS,
  PETAL_COUNT,
  PETAL_COUNT_LOW,
  PETAL_FALL_SPEED,
  PETAL_SIZE,
  PETAL_SWAY,
  PETAL_TUMBLE,
} from "./tuning";

const PALETTE = PETAL_COLORS.map((color) => new THREE.Color(color));

/** Fills two buffers with a random colour and four random numbers per petal. */
function randomLooks(count) {
  const tints = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const tint = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    tints[i * 3] = tint.r;
    tints[i * 3 + 1] = tint.g;
    tints[i * 3 + 2] = tint.b;
    for (let n = 0; n < 4; n++) seeds[i * 4 + n] = Math.random();
  }

  return { tints, seeds };
}

/* ---------------- falling ---------------- */

function buildFalling(petal) {
  const [width, height, depth] = PETAL_AREA;
  const starts = new Float32Array(PETAL_COUNT * 3);
  for (let i = 0; i < PETAL_COUNT; i++) {
    starts[i * 3] = Math.random() * width;
    starts[i * 3 + 1] = Math.random() * height;
    starts[i * 3 + 2] = Math.random() * depth;
  }
  const { tints, seeds } = randomLooks(PETAL_COUNT);

  const geometry = createPetalGeometry(PETAL_COUNT, {
    aStart: [starts, 3],
    aSeed: [seeds, 4],
    aTint: [tints, 3],
  });

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uPetal: { value: petal },
      uClock: { value: 0 },
      uSpin: { value: 0 },
      uWind: { value: new THREE.Vector2() },
      uArea: { value: new THREE.Vector3(width, height, depth) },
      uCorner: {
        value: new THREE.Vector3(
          PETAL_CENTER[0] - width / 2,
          0,
          PETAL_CENTER[1] - depth / 2,
        ),
      },
      uSize: { value: PETAL_SIZE },
      uFall: { value: PETAL_FALL_SPEED },
      uSway: { value: PETAL_SWAY },
      uTumble: { value: PETAL_TUMBLE },
      uBrightness: { value: PETAL_BRIGHTNESS },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aStart, aTint;
      attribute vec4 aSeed;
      uniform float uClock, uSpin, uSize, uFall, uSway, uTumble, uBrightness;
      uniform vec2 uWind;
      uniform vec3 uArea, uCorner;
      varying vec2 vUv;
      varying vec3 vColor;

      ${TURN_GLSL}

      void main() {
        vUv = uv;

        // Down with time and along with the wind, each at its own pace. One
        // that leaves the box comes back in at the other side.
        vec3 spot = aStart;
        spot.y -= uClock * uFall * (0.6 + 0.8 * aSeed.x);
        spot.xz += uWind * (0.75 + 0.5 * aSeed.y);
        spot = mod(spot, uArea);
        float height = spot.y / uArea.y; // 0 on the water, 1 at the top

        // A falling petal swings from side to side.
        spot.x += sin(uClock * 0.8 + aSeed.z * 6.283) * uSway;
        spot.z += cos(uClock * 0.6 + aSeed.w * 6.283) * uSway * 0.7;

        // It grows from nothing at the top and shrinks away as it lands, so
        // none is seen to pop in or out.
        float grown = (1.0 - smoothstep(0.9, 1.0, height)) * smoothstep(0.0, 0.05, height);

        vec3 axis = normalize(aSeed.xyz - 0.5 + 0.001);
        float angle = aSeed.w * 6.283 + uSpin * uTumble * (0.5 + aSeed.x);
        vec3 petal = vec3(position.xy, position.x * position.x * 0.7)
          * uSize * (0.7 + 0.6 * aSeed.y) * grown;

        // Brightest when its flat side is to the sky.
        float facing = abs(turn(vec3(0.0, 0.0, 1.0), axis, angle).y);
        vColor = aTint * uBrightness * (0.6 + 0.4 * facing);

        vec3 world = uCorner + spot + turn(petal, axis, angle);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: PETAL_FRAGMENT,
    side: THREE.DoubleSide,
  });

  return { geometry, material };
}

/* ---------------- floating ---------------- */

function buildFloating(petal) {
  const starts = new Float32Array(FLOATING_COUNT * 2);
  for (let i = 0; i < starts.length; i++) starts[i] = Math.random() * FLOATING_AREA;
  const { tints, seeds } = randomLooks(FLOATING_COUNT);

  const geometry = createPetalGeometry(FLOATING_COUNT, {
    aStart: [starts, 2],
    aSeed: [seeds, 4],
    aTint: [tints, 3],
  });

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uPetal: { value: petal },
      uClock: { value: 0 },
      uWind: { value: new THREE.Vector2() },
      uDrift: { value: new THREE.Vector2(...FLOATING_DRIFT) },
      uArea: { value: FLOATING_AREA },
      uIsland: { value: ISLAND_RADIUS },
      uSize: { value: FLOATING_SIZE },
      uBrightness: { value: PETAL_BRIGHTNESS * 0.8 },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aStart;
      attribute vec3 aTint;
      attribute vec4 aSeed;
      uniform float uClock, uArea, uIsland, uSize, uBrightness;
      uniform vec2 uWind, uDrift;
      varying vec2 vUv;
      varying vec3 vColor;

      void main() {
        vUv = uv;

        // They drift slowly, and a gust moves them a little.
        vec2 spot = mod(aStart + uClock * uDrift + uWind * 0.12, uArea);

        // Small at the edge of their square, where they come and go, and
        // none where the island is.
        vec2 fromEdge = min(spot, uArea - spot);
        float grown = smoothstep(0.0, 3.0, min(fromEdge.x, fromEdge.y));
        spot -= uArea * 0.5;
        grown *= smoothstep(uIsland * 0.95, uIsland * 1.25, length(spot));

        // Lying flat, each turned its own way and turning slowly.
        float angle = aSeed.x * 6.283 + uClock * 0.15 * (aSeed.y - 0.5);
        float c = cos(angle), s = sin(angle);
        vec2 lying = position.xy * uSize * (0.7 + 0.6 * aSeed.z) * grown;
        vec3 world = vec3(
          spot.x + c * lying.x - s * lying.y,
          0.05,
          spot.y + s * lying.x + c * lying.y
        );

        vColor = aTint * uBrightness * (0.85 + 0.15 * aSeed.w);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: PETAL_FRAGMENT,
    side: THREE.DoubleSide,
  });

  return { geometry, material };
}

/* ---------------- thrown off by a gust ---------------- */

function buildBurst(petal) {
  const origins = new Float32Array(GUST_PETALS * 3);
  const pushes = new Float32Array(GUST_PETALS * 3);
  // Born long ago: until the first gust, none of them shows.
  const births = new Float32Array(GUST_PETALS).fill(-1e6);
  const { tints, seeds } = randomLooks(GUST_PETALS);

  const geometry = createPetalGeometry(GUST_PETALS, {
    aOrigin: [origins, 3],
    aPush: [pushes, 3],
    aBirth: [births, 1],
    aSeed: [seeds, 4],
    aTint: [tints, 3],
  });

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uPetal: { value: petal },
      uClock: { value: 0 },
      uSpin: { value: 0 },
      uLife: { value: GUST_PETAL_LIFE },
      uSize: { value: PETAL_SIZE },
      uFall: { value: PETAL_FALL_SPEED },
      uSway: { value: PETAL_SWAY },
      uTumble: { value: PETAL_TUMBLE },
      uBrightness: { value: PETAL_BRIGHTNESS },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aOrigin, aPush, aTint;
      attribute float aBirth;
      attribute vec4 aSeed;
      uniform float uClock, uSpin, uLife, uSize, uFall, uSway, uTumble, uBrightness;
      varying vec2 vUv;
      varying vec3 vColor;

      ${TURN_GLSL}

      void main() {
        vUv = uv;
        float age = uClock - aBirth;

        // The gust carries it off, losing its hold as it goes, while the
        // petal sinks and swings like any other.
        float carried = (1.0 - exp(-age * 0.6)) / 0.6;
        vec3 spot = aOrigin + aPush * carried;
        spot.y -= uFall * age * (0.7 + 0.6 * aSeed.x);
        spot.x += sin(age * 1.3 + aSeed.z * 6.283) * uSway * 0.6;
        spot.z += cos(age * 1.1 + aSeed.w * 6.283) * uSway * 0.4;

        // Nothing before it is thrown or after its time is up, and it
        // shrinks away near the water.
        float grown = smoothstep(0.0, 0.3, age) * (1.0 - smoothstep(uLife - 1.5, uLife, age))
          * smoothstep(0.1, 0.8, spot.y);

        vec3 axis = normalize(aSeed.xyz - 0.5 + 0.001);
        float angle = aSeed.w * 6.283 + uSpin * uTumble * (0.8 + aSeed.x);
        vec3 petal = vec3(position.xy, position.x * position.x * 0.7)
          * uSize * (0.7 + 0.6 * aSeed.y) * grown;

        float facing = abs(turn(vec3(0.0, 0.0, 1.0), axis, angle).y);
        vColor = aTint * uBrightness * (0.6 + 0.4 * facing);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(spot + turn(petal, axis, angle), 1.0);
      }
    `,
    fragmentShader: PETAL_FRAGMENT,
    side: THREE.DoubleSide,
  });

  return { geometry, material };
}

/**
 * Throws the whole burst off the crown, from twigs picked at random, the way
 * the gust is blowing (`heading`, along x and z).
 */
function throwBurst(geometry, twigs, heading, now) {
  const origins = geometry.attributes.aOrigin;
  const pushes = geometry.attributes.aPush;
  const births = geometry.attributes.aBirth;

  for (let i = 0; i < GUST_PETALS; i++) {
    const twig = twigs[Math.floor(Math.random() * twigs.length)].position;
    const scatter = () => (Math.random() - 0.5) * BLOSSOM_CLUSTER_RADIUS * 1.4;
    origins.setXYZ(i, twig.x + scatter(), twig.y + scatter(), twig.z + scatter());

    const speed = GUST_SPEED * (0.5 + Math.random() * 0.7);
    pushes.setXYZ(
      i,
      heading.x * speed + (Math.random() - 0.5) * 3,
      Math.random() * 2.5,
      heading.y * speed + (Math.random() - 0.5) * 3,
    );

    // Not all at once: the gust takes a moment to work through the crown.
    births.setX(i, now + Math.random() * 0.9);
  }

  origins.needsUpdate = true;
  pushes.needsUpdate = true;
  births.needsUpdate = true;
}

/* ---------------- all of them ---------------- */

/**
 * @param {THREE.Texture} props.petal - the petal texture
 * @param {Array} props.twigs - the tree's twigs; a gust throws petals off them
 * @param {Object} props.wind - the scene's wind: its clocks, how far it has
 *   carried things, how many gusts there have been and which way the last
 *   one blew
 * @param {boolean} props.low - fewer falling petals (small screen, slow machine)
 */
export default function Petals({ petal, twigs, wind, low }) {
  const falling = useMemo(() => buildFalling(petal), [petal]);
  const floating = useMemo(() => buildFloating(petal), [petal]);
  const burst = useMemo(() => buildBurst(petal), [petal]);
  const gustsSeen = useRef(0);

  useEffect(
    () => () => {
      for (const set of [falling, floating, burst]) {
        set.geometry.dispose();
        set.material.dispose();
      }
    },
    [falling, floating, burst],
  );

  useEffect(() => {
    falling.geometry.instanceCount = low ? PETAL_COUNT_LOW : PETAL_COUNT;
  }, [falling, low]);

  useFrame(() => {
    if (wind.gusts !== gustsSeen.current) {
      gustsSeen.current = wind.gusts;
      throwBurst(burst.geometry, twigs, wind.heading, wind.clock);
    }

    falling.material.uniforms.uClock.value = wind.clock;
    falling.material.uniforms.uSpin.value = wind.spin;
    falling.material.uniforms.uWind.value.copy(wind.carried);

    floating.material.uniforms.uClock.value = wind.clock;
    floating.material.uniforms.uWind.value.copy(wind.carried);

    burst.material.uniforms.uClock.value = wind.clock;
    burst.material.uniforms.uSpin.value = wind.spin;
  });

  return (
    <>
      <mesh
        geometry={falling.geometry}
        material={falling.material}
        frustumCulled={false}
      />
      <mesh
        geometry={burst.geometry}
        material={burst.material}
        frustumCulled={false}
      />
      <mesh
        layers={UNMIRRORED}
        geometry={floating.geometry}
        material={floating.material}
        frustumCulled={false}
      />
    </>
  );
}
