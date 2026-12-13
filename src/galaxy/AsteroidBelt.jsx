// src/galaxy/AsteroidBelt.jsx
// The asteroid belt between the projects ring and the courses ring: tumbling
// rocks lit from the centre planet, in a faint band of glowing dust. The whole
// belt drifts slowly round the centre.
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  BELT_DUST_BRIGHTNESS,
  BELT_DUST_COLOR,
  BELT_DUST_COUNT,
  BELT_HEIGHT,
  BELT_LIGHT_INTENSITY,
  BELT_ORBIT_SPEED,
  BELT_RADIUS,
  BELT_ROCK_COLOR,
  BELT_ROCK_COUNT,
  BELT_ROCK_MAX_SIZE,
  BELT_ROCK_MIN_SIZE,
  BELT_ROCK_TUMBLE_SPEED,
  BELT_WIDTH,
} from "./tuning";

// The dust reaches a little past the rocks, so the belt has a soft edge.
const DUST_SPREAD = 1.15;

/** -1 to 1, mostly near 0: things crowd the middle of the belt. */
function spread() {
  return Math.random() + Math.random() - 1;
}

/** A point in the belt, as [x, y, z]. */
function beltPoint(widthScale = 1) {
  const radius = BELT_RADIUS + spread() * (BELT_WIDTH / 2) * widthScale;
  const angle = Math.random() * Math.PI * 2;
  return [
    Math.cos(angle) * radius,
    spread() * BELT_HEIGHT * widthScale,
    Math.sin(angle) * radius,
  ];
}

/** One lumpy rock shape, shared by every rock. */
function buildRockGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // A smooth bump pattern, so the copies of a shared corner move together
    // and the surface stays closed.
    const bump =
      Math.sin(v.x * 2.3 + 1.1) * Math.sin(v.y * 2.9 + 0.4) +
      Math.sin(v.z * 3.4 + 2.0) * Math.sin(v.x * 1.7 + 0.8);
    v.multiplyScalar(1 + 0.16 * bump);
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/** Where each rock sits, its shape, colour and how it tumbles. */
function buildRocks() {
  const base = new THREE.Color(BELT_ROCK_COLOR);
  const rocks = [];

  for (let i = 0; i < BELT_ROCK_COUNT; i++) {
    // Mostly small, a few big.
    const size =
      BELT_ROCK_MIN_SIZE +
      Math.pow(Math.random(), 3) * (BELT_ROCK_MAX_SIZE - BELT_ROCK_MIN_SIZE);

    rocks.push({
      position: new THREE.Vector3(...beltPoint()),
      // Squashed differently on each axis, so no two look the same.
      scale: new THREE.Vector3(
        size * (0.6 + Math.random() * 0.4),
        size * (0.6 + Math.random() * 0.4),
        size * (0.6 + Math.random() * 0.4),
      ),
      start: new THREE.Quaternion().random(),
      axis: new THREE.Vector3().randomDirection(),
      speed: (0.2 + Math.random() * 0.8) * BELT_ROCK_TUMBLE_SPEED,
      color: base.clone().multiplyScalar(0.75 + Math.random() * 0.5),
    });
  }

  return rocks;
}

function buildDust(tex) {
  const positions = new Float32Array(BELT_DUST_COUNT * 3);
  const sizes = new Float32Array(BELT_DUST_COUNT);
  const phases = new Float32Array(BELT_DUST_COUNT);

  for (let i = 0; i < BELT_DUST_COUNT; i++) {
    positions.set(beltPoint(DUST_SPREAD), i * 3);
    sizes[i] = 0.5 + Math.random() * 1.1;
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: tex },
      uColor: {
        value: new THREE.Color(BELT_DUST_COLOR).multiplyScalar(
          BELT_DUST_BRIGHTNESS,
        ),
      },
    },
    vertexShader: `
      attribute float aSize, aPhase;
      uniform float uTime;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float shimmer = sin(uTime * 0.5 + aPhase * 6.283) * 0.15 + 1.0;
        gl_PointSize = aSize * shimmer * (250.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTexture;
      uniform vec3 uColor;
      void main() {
        vec4 t = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(uColor * t.rgb, t.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

// Reused every frame, so nothing is allocated while the belt turns.
const placer = new THREE.Object3D();
const turn = new THREE.Quaternion();

/** Writes every rock's place and current tumble into the instanced mesh. */
function placeRocks(mesh, rocks, time) {
  for (let i = 0; i < rocks.length; i++) {
    const rock = rocks[i];
    turn.setFromAxisAngle(rock.axis, time * rock.speed);
    placer.position.copy(rock.position);
    placer.quaternion.copy(rock.start).multiply(turn);
    placer.scale.copy(rock.scale);
    placer.updateMatrix();
    mesh.setMatrixAt(i, placer.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export default function AsteroidBelt() {
  const groupRef = useRef();
  const rocksRef = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const tex = useMemo(() => createStarTexture(), []);

  const rockGeometry = useMemo(() => buildRockGeometry(), []);
  const rocks = useMemo(() => buildRocks(), []);
  const dust = useMemo(() => buildDust(tex), [tex]);

  // Before the first frame: put the rocks in place and colour them.
  useLayoutEffect(() => {
    const mesh = rocksRef.current;
    placeRocks(mesh, rocks, 0);
    rocks.forEach((rock, i) => mesh.setColorAt(i, rock.color));
    mesh.instanceColor.needsUpdate = true;
  }, [rocks]);

  useFrame(({ clock }) => {
    if (still) return;
    const time = clock.elapsedTime;
    dust.material.uniforms.uTime.value = time;
    if (groupRef.current) groupRef.current.rotation.y = time * BELT_ORBIT_SPEED;
    if (rocksRef.current) placeRocks(rocksRef.current, rocks, time);
  });

  // No pointer handlers on purpose: clicks pass through to the planets.
  return (
    <>
      {/* The centre planet as the sun. Only the rocks respond to lights;
          everything else in the galaxy draws its own glow. */}
      <pointLight intensity={BELT_LIGHT_INTENSITY} decay={0} />

      <group ref={groupRef}>
        <instancedMesh
          ref={rocksRef}
          args={[rockGeometry, undefined, BELT_ROCK_COUNT]}
          frustumCulled={false}
        >
          <meshStandardMaterial flatShading roughness={1} metalness={0} />
        </instancedMesh>

        <points
          geometry={dust.geometry}
          material={dust.material}
          frustumCulled={false}
        />
      </group>
    </>
  );
}
