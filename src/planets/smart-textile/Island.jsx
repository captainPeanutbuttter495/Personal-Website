// src/planets/smart-textile/Island.jsx
// The island the tree stands on: a low mossy dome with wet stone round its
// shore and a few rocks. Its shape comes from islandShape.js.
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import { islandHeightAt, shoreRadius } from "./islandShape";
import {
  ISLAND_MOSS_COLOR,
  ISLAND_SHORE_COLOR,
  ROCK_COLOR,
  ROCK_COUNT,
} from "./tuning";

const RINGS = 16; // from the middle out to the edge
const SPOKES = 80; // round the island
// The ground carries on past the shore, down under the water.
const EDGE = 1.25;

function buildGround() {
  const random = seededRandom(3);
  const positions = [];
  const colors = [];
  const indices = [];

  const moss = new THREE.Color(ISLAND_MOSS_COLOR);
  const shore = new THREE.Color(ISLAND_SHORE_COLOR);
  const color = new THREE.Color();

  for (let ring = 0; ring <= RINGS; ring++) {
    const reach = (ring / RINGS) * EDGE;

    for (let spoke = 0; spoke <= SPOKES; spoke++) {
      const angle = (spoke / SPOKES) * Math.PI * 2;
      const radius = reach * shoreRadius(angle);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // A little unevenness, except at the middle and along the seam where
      // the last spoke meets the first.
      const seam = spoke === 0 || spoke === SPOKES;
      const bump = ring === 0 || seam ? 0 : (random() - 0.5) * 0.14;
      const y = islandHeightAt(x, z) + bump;
      positions.push(x, y, z);

      // Moss on top, patchy; bare wet stone down by the water.
      const dry = THREE.MathUtils.smoothstep(y, 0.05, 0.55);
      color.copy(shore).lerp(moss, dry).multiplyScalar(0.85 + random() * 0.3);
      colors.push(color.r, color.g, color.b);
    }
  }

  const row = SPOKES + 1;
  for (let ring = 0; ring < RINGS; ring++) {
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const a = ring * row + spoke;
      const b = a + row;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Where the rocks lie: most along the shore, some half in the water. */
function placeRocks() {
  const random = seededRandom(19);
  const rocks = [];

  for (let i = 0; i < ROCK_COUNT; i++) {
    const angle = random() * Math.PI * 2;
    const radius = shoreRadius(angle) * (0.82 + random() * 0.26);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const size = 0.5 + random() * 0.9;

    rocks.push({
      position: [x, Math.max(islandHeightAt(x, z), 0) + size * 0.15, z],
      rotation: [random() * 3, random() * 3, random() * 3],
      scale: [size * (0.8 + random() * 0.6), size * 0.6, size * (0.8 + random() * 0.6)],
    });
  }

  return rocks;
}

export default function Island() {
  const ground = useMemo(() => buildGround(), []);
  const rocks = useMemo(() => placeRocks(), []);
  const rock = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);

  useEffect(
    () => () => {
      ground.dispose();
      rock.dispose();
    },
    [ground, rock],
  );

  return (
    <>
      <mesh geometry={ground}>
        <meshStandardMaterial vertexColors roughness={1} metalness={0} />
      </mesh>

      {rocks.map((placed, i) => (
        <mesh key={i} geometry={rock} {...placed}>
          <meshStandardMaterial color={ROCK_COLOR} roughness={0.95} flatShading />
        </mesh>
      ))}
    </>
  );
}
