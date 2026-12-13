// src/planets/smart-textile/Koi.jsx
// The koi in the pond. They wander round the island, dart away from the
// pointer when it comes near, and gather at the spot where the water is
// clicked. Each is a flat shape lying just on the water, drawn soft and a
// little see-through so it reads as under the surface.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { UNMIRRORED } from "./layers";
import {
  KOI_COUNT,
  KOI_FAR,
  KOI_FEED_TIME,
  KOI_FLEE_SPEED,
  KOI_GLOW,
  KOI_LENGTH,
  KOI_NEAR,
  KOI_PATTERNS,
  KOI_SHY_RADIUS,
  KOI_SPEED,
  KOI_TURN_SPEED,
  RIPPLE_COLOR,
  RIPPLE_SIZE,
  RIPPLE_TIME,
} from "./tuning";

const WATERLINE = 0.04; // just above the water, so the fish are not lost in it
const LYING_FLAT = [-Math.PI / 2, 0, 0];
const RIPPLE_GAP = 0.35; // seconds the second ring follows the first

function buildKoi() {
  // A strip lying on the water: tail at -x, nose at +x.
  const strip = new THREE.PlaneGeometry(KOI_LENGTH, KOI_LENGTH * 0.42, 16, 1);
  strip.rotateX(-Math.PI / 2);

  const bodies = new Float32Array(KOI_COUNT * 3);
  const patches = new Float32Array(KOI_COUNT * 3);
  const seeds = new Float32Array(KOI_COUNT);
  const color = new THREE.Color();

  for (let i = 0; i < KOI_COUNT; i++) {
    const [body, patch] = KOI_PATTERNS[i % KOI_PATTERNS.length];
    color.set(body).toArray(bodies, i * 3);
    color.set(patch).toArray(patches, i * 3);
    seeds[i] = Math.random();
  }

  strip.setAttribute("aBody", new THREE.InstancedBufferAttribute(bodies, 3));
  strip.setAttribute("aPatch", new THREE.InstancedBufferAttribute(patches, 3));
  strip.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
  // How far through its tail beat each fish is; set every frame.
  const swims = new THREE.InstancedBufferAttribute(new Float32Array(KOI_COUNT), 1);
  swims.setUsage(THREE.DynamicDrawUsage);
  strip.setAttribute("aSwim", swims);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uLength: { value: KOI_LENGTH },
      uGlow: { value: KOI_GLOW },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aBody, aPatch;
      attribute float aSeed, aSwim;
      uniform float uLength;
      varying vec2 vUv;
      varying vec3 vBody, vPatch;
      varying float vSeed;

      void main() {
        vUv = uv;
        vBody = aBody;
        vPatch = aPatch;
        vSeed = aSeed;

        // The body bends from side to side as it swims, the tail most.
        vec3 spot = position;
        float tailward = 1.0 - uv.x;
        spot.z += sin(aSwim - uv.x * 4.0) * 0.2 * tailward * tailward * uLength;

        gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(spot, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uGlow;
      varying vec2 vUv;
      varying vec3 vBody, vPatch;
      varying float vSeed;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
          mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float along = vUv.x; // 0 at the tip of the tail, 1 at the nose
        float across = abs(vUv.y - 0.5) * 2.0; // 0 on the spine, 1 at the edge

        // The body: widest behind the head, narrowing to the tail's stem.
        float s = clamp((along - 0.3) / 0.7, 0.0, 1.0);
        float halfBody = 0.05 + 0.62 * pow(s, 0.55) * pow(1.0 - s, 0.42);
        float body = (1.0 - smoothstep(halfBody - 0.07, halfBody, across)) * step(0.3, along);

        // The tail fin: a fan with a notch in its end.
        float t = clamp(1.0 - along / 0.34, 0.0, 1.0);
        float halfFin = 0.06 + 0.5 * pow(t, 0.8);
        float notch = 0.4 * max(t - 0.5, 0.0) / 0.5;
        float fin = (1.0 - smoothstep(halfFin - 0.08, halfFin, across))
          * smoothstep(notch - 0.06, notch, across)
          * (1.0 - step(0.34, along));

        // The two side fins, behind the head.
        float side = length(vec2((along - 0.7) / 0.09, (across - 0.46) / 0.2));
        float sideFin = 1.0 - smoothstep(0.7, 1.0, side);

        float cover = max(body, max(fin, sideFin) * 0.5);
        if (cover < 0.02) discard;

        // Patches of the second colour, different on every fish. The fins
        // are paler than the body.
        float patchy = smoothstep(0.5, 0.58, noise(vec2(along * 4.0 + vSeed * 17.0, vUv.y * 2.4 + vSeed * 5.0)));
        vec3 color = mix(vBody, vPatch, patchy);
        color = mix(mix(color, vec3(1.0), 0.35), color, body);

        gl_FragColor = vec4(color * uGlow, cover * 0.92);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  return { strip, material };
}

/** Each fish starts somewhere round the island, swimming along the shore. */
function createShoal() {
  return Array.from({ length: KOI_COUNT }, (_, i) => {
    const around = (i / KOI_COUNT) * Math.PI * 2 + Math.random();
    const radius = KOI_NEAR + 2 + Math.random() * (KOI_FAR - KOI_NEAR - 4);
    const way = Math.random() < 0.5 ? -1 : 1; // which way round it circles

    return {
      x: Math.cos(around) * radius,
      z: Math.sin(around) * radius,
      heading: around + (way * Math.PI) / 2,
      speed: KOI_SPEED,
      pace: 0.75 + Math.random() * 0.5, // some are quicker than others
      way,
      targetX: 0,
      targetZ: 0,
      retargetAt: 0,
      swim: Math.random() * 6.28,
      side: (i / KOI_COUNT) * Math.PI * 2, // its place in the ring at a feed
    };
  });
}

/** Somewhere new to swim to: on round the island, nearer or farther out. */
function pickTarget(fish, now) {
  const around = Math.atan2(fish.z, fish.x) + fish.way * (0.5 + Math.random() * 0.6);
  const radius = KOI_NEAR + 1 + Math.random() * (KOI_FAR - KOI_NEAR - 1);
  fish.targetX = Math.cos(around) * radius;
  fish.targetZ = Math.sin(around) * radius;
  fish.retargetAt = now + 6 + Math.random() * 8;
  // Now and then one turns back the other way.
  if (Math.random() < 0.15) fish.way = -fish.way;
}

/**
 * @param {Object} props.water - what the pond passes on: `pointer` ({ on, x,
 *   z }: where the pointer is on the water) and `feed` ({ x, z, at }: where
 *   and when the water was last clicked)
 * @param {boolean} props.still - the fish hold still (reduced motion)
 */
export default function Koi({ water, still = false }) {
  const meshRef = useRef();
  const ringRefs = useRef([]);
  const koi = useMemo(() => buildKoi(), []);
  const shoal = useMemo(() => createShoal(), []);
  const placed = useMemo(() => new THREE.Object3D(), []);

  useEffect(
    () => () => {
      koi.strip.dispose();
      koi.material.dispose();
    },
    [koi],
  );

  useFrame(({ clock }, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const now = clock.elapsedTime;
    const dt = still ? 0 : Math.min(delta, 0.05);
    const { pointer, feed } = water;
    const feeding = now - feed.at < KOI_FEED_TIME;
    const swims = koi.strip.attributes.aSwim;

    shoal.forEach((fish, i) => {
      let wantX;
      let wantZ;
      let pace = KOI_SPEED * fish.pace;
      let turn = KOI_TURN_SPEED;

      if (feeding) {
        // Hurry to the spot, then mill round it, each on its own side.
        wantX = feed.x + Math.cos(fish.side + now * 0.5) * 1.7;
        wantZ = feed.z + Math.sin(fish.side + now * 0.5) * 1.7;
        const away = Math.hypot(feed.x - fish.x, feed.z - fish.z);
        if (away > 4) pace = KOI_FLEE_SPEED * 0.7;
        turn *= 2;
      } else {
        const arrived =
          Math.hypot(fish.targetX - fish.x, fish.targetZ - fish.z) < 2;
        if (arrived || now > fish.retargetAt) pickTarget(fish, now);
        wantX = fish.targetX;
        wantZ = fish.targetZ;

        if (pointer.on) {
          const dx = fish.x - pointer.x;
          const dz = fish.z - pointer.z;
          const near = Math.hypot(dx, dz);
          if (near < KOI_SHY_RADIUS) {
            // Straight away from the pointer, faster the nearer it is.
            wantX = fish.x + (dx / (near || 1)) * 6;
            wantZ = fish.z + (dz / (near || 1)) * 6;
            pace = KOI_FLEE_SPEED * (1 - 0.5 * (near / KOI_SHY_RADIUS));
            turn *= 3;
          }
        }
      }

      // Too close to the island: head back out, whatever else it wanted.
      const fromIsland = Math.hypot(fish.x, fish.z);
      if (fromIsland < KOI_NEAR) {
        wantX = (fish.x / fromIsland) * (KOI_NEAR + 4);
        wantZ = (fish.z / fromIsland) * (KOI_NEAR + 4);
      }

      // Turn toward where it wants to go, no faster than a fish can.
      const wanted = Math.atan2(wantZ - fish.z, wantX - fish.x);
      let swing = wanted - fish.heading;
      swing = Math.atan2(Math.sin(swing), Math.cos(swing));
      fish.heading += THREE.MathUtils.clamp(swing, -turn * dt, turn * dt);

      fish.speed += (pace - fish.speed) * Math.min(1, dt * 3);
      fish.x += Math.cos(fish.heading) * fish.speed * dt;
      fish.z += Math.sin(fish.heading) * fish.speed * dt;
      // The tail beats faster the faster the fish goes.
      fish.swim += dt * (2.5 + fish.speed * 2.2);

      // The strip's nose is at +x; turning it by -heading points it along
      // (cos heading, sin heading) on the water.
      placed.position.set(fish.x, WATERLINE, fish.z);
      placed.rotation.set(0, -fish.heading, 0);
      placed.updateMatrix();
      mesh.setMatrixAt(i, placed.matrix);
      swims.setX(i, fish.swim);
    });

    mesh.instanceMatrix.needsUpdate = true;
    swims.needsUpdate = true;

    // The rings a click leaves: each spreads and fades.
    ringRefs.current.forEach((ring, i) => {
      if (!ring) return;
      const age = (now - feed.at - i * RIPPLE_GAP) / RIPPLE_TIME;
      ring.visible = age > 0 && age < 1;
      if (!ring.visible) return;
      ring.position.set(feed.x, WATERLINE + 0.01, feed.z);
      ring.scale.setScalar(Math.max(RIPPLE_SIZE * age, 0.001));
      ring.material.opacity = (1 - age) ** 1.5;
    });
  });

  return (
    <>
      <instancedMesh
        ref={meshRef}
        args={[koi.strip, koi.material, KOI_COUNT]}
        layers={UNMIRRORED}
        frustumCulled={false}
      />

      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(ring) => {
            ringRefs.current[i] = ring;
          }}
          layers={UNMIRRORED}
          rotation={LYING_FLAT}
          visible={false}
        >
          <ringGeometry args={[0.9, 1, 64]} />
          <meshBasicMaterial
            color={RIPPLE_COLOR}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </>
  );
}
