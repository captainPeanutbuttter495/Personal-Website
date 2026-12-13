// src/planets/about-me/Island.jsx
// The island: a low bank of sand, darker where the sea wets it, with a few
// rocks along the shore. Its shape is in islandShape.js, which the things
// standing on it use too.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { islandHeightAt, shoreAt } from "./islandShape";
import {
  ISLAND_LENGTH,
  ISLAND_WIDTH,
  ROCK_COLOR,
  SAND_COLOR,
  WET_SAND_COLOR,
} from "./tuning";

const RINGS = 30; // from the middle out
const SPOKES = 84; // round it
const REACH = 1.4; // how far past the shore the sand goes on under the water

function buildSand() {
  const positions = [];
  const colors = [];
  const indices = [];

  const dry = new THREE.Color(SAND_COLOR);
  const wet = new THREE.Color(WET_SAND_COLOR);
  const color = new THREE.Color();
  const random = seededRandom(7);

  for (let ring = 0; ring <= RINGS; ring++) {
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const angle = (spoke / SPOKES) * Math.PI * 2;
      const out = (ring / RINGS) * REACH * shoreAt(angle);
      const x = Math.cos(angle) * out * ISLAND_LENGTH;
      const z = Math.sin(angle) * out * ISLAND_WIDTH;
      const y = islandHeightAt(x, z);
      positions.push(x, y, z);

      // Wet near the water, and each patch of sand a little lighter or
      // darker than the next.
      color
        .copy(wet)
        .lerp(dry, THREE.MathUtils.smoothstep(y, 0.2, 1.6))
        .multiplyScalar(0.92 + random() * 0.16);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let ring = 0; ring < RINGS; ring++) {
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const next = (spoke + 1) % SPOKES;
      const a = ring * SPOKES + spoke;
      const b = ring * SPOKES + next;
      const c = (ring + 1) * SPOKES + spoke;
      const d = (ring + 1) * SPOKES + next;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Rocks set along the shore, each its own size and turned its own way. */
function placeRocks() {
  const random = seededRandom(19);
  const rocks = [];

  for (let i = 0; i < 9; i++) {
    const angle = random() * Math.PI * 2;
    const out = (0.9 + random() * 0.18) * shoreAt(angle);
    const x = Math.cos(angle) * out * ISLAND_LENGTH;
    const z = Math.sin(angle) * out * ISLAND_WIDTH;
    const size = 1.2 + random() * 2.4;
    rocks.push({
      position: [x, Math.max(islandHeightAt(x, z), -0.5) + size * 0.25, z],
      scale: [size * (0.8 + random() * 0.6), size * (0.5 + random() * 0.4), size],
      rotation: [random() * 3, random() * 3, random() * 3],
    });
  }
  return rocks;
}

export default function Island() {
  const sand = useMemo(() => buildSand(), []);
  const rocks = useMemo(() => placeRocks(), []);
  const looks = useMemo(
    () => ({
      sand: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        flatShading: true,
      }),
      rock: new THREE.MeshStandardMaterial({
        color: ROCK_COLOR,
        roughness: 0.95,
        flatShading: true,
      }),
    }),
    [],
  );

  useEffect(
    () => () => {
      sand.dispose();
      looks.sand.dispose();
      looks.rock.dispose();
    },
    [sand, looks],
  );

  return (
    <>
      <mesh geometry={sand} material={looks.sand} />
      {rocks.map((rock, i) => (
        <mesh
          key={i}
          material={looks.rock}
          position={rock.position}
          scale={rock.scale}
          rotation={rock.rotation}
        >
          <dodecahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </>
  );
}
