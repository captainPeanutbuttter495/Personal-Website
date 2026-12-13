// src/planets/pokeshop/TallGrass.jsx
// The patches of tall grass the creatures hide in, and the small flowers
// scattered over the short grass. Both sway in the breeze, shake wherever
// something moves through them, and bend under the bell's ring of light. A
// click on a patch rustles it.
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

import { seededRandom } from "../../shared/seededRandom";
import Hint from "./Hint";
import { createSheet } from "../../shared/pixelArt";
import {
  createInstancedQuad,
  createSpriteMaterial,
  noRaycast,
} from "./spriteMaterial";
import { flowers, tufts } from "./sprites/scenery";
import {
  HALF,
  KIND,
  groundAt,
  kindAt,
  patchAt,
  tileHeight,
  tileKind,
} from "./terrainShape";
import {
  CLICK_SLOP,
  FLOWER_COUNT,
  GRASS_PATCHES,
  GRASS_SWAY,
  MEADOW_REACH,
  PIXEL,
  TILE,
  TUFTS_PER_TILE,
  TUFTS_PER_TILE_LOW,
} from "./tuning";

const TUFT_SIZE = 16 * PIXEL;
const FLOWER_SIZE = 8 * PIXEL;

/** One instanced mesh of sprites from a list of { x, y, z, size, frame, flip, phase }. */
function buildSprites(list, material) {
  const { geometry, looks } = createInstancedQuad(list.length);
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  const matrix = new THREE.Matrix4();

  list.forEach((item, i) => {
    matrix.makeScale(item.size, item.size, 1);
    matrix.setPosition(item.x, item.y, item.z);
    mesh.setMatrixAt(i, matrix);
    looks.setXYZW(i, item.frame, item.flip, item.phase, 0);
  });

  mesh.frustumCulled = false;
  mesh.raycast = noRaycast;
  return mesh;
}

function layTufts(perTile) {
  const random = seededRandom(71);
  const list = [];

  for (let iz = -HALF; iz < HALF; iz++) {
    for (let ix = -HALF; ix < HALF; ix++) {
      if (tileKind(ix, iz) !== KIND.UNDERGROWTH) continue;
      const y = tileHeight(ix, iz);
      for (let n = 0; n < perTile; n++) {
        list.push({
          x: (ix + random()) * TILE,
          y,
          z: (iz + random()) * TILE,
          size: TUFT_SIZE * (0.9 + random() * 0.3),
          frame: random() < 0.5 ? 0 : 1,
          flip: random() < 0.5 ? 1 : -1,
          phase: random(),
        });
      }
    }
  }
  return list;
}

function layFlowers() {
  const random = seededRandom(83);
  const list = [];

  for (let tries = 0; list.length < FLOWER_COUNT && tries < FLOWER_COUNT * 8; tries++) {
    const x = (random() * 2 - 1) * MEADOW_REACH.x;
    const z = MEADOW_REACH.back + random() * (MEADOW_REACH.front - MEADOW_REACH.back);
    if (kindAt(x, z) !== KIND.GRASS) continue;
    list.push({
      x,
      y: groundAt(x, z),
      z,
      size: FLOWER_SIZE,
      frame: Math.floor(random() * 3),
      flip: random() < 0.5 ? 1 : -1,
      phase: random(),
    });
  }
  return list;
}

// Scratch value for finding where a click meets the grass.
const hit = new THREE.Vector3();

/**
 * The unseen shape over one patch that takes the pointer for its grass.
 */
function Patch({ index, onRustle }) {
  const patch = GRASS_PATCHES[index];
  const ground = groundAt(patch.x, patch.z);
  const [hovered, setHovered] = useState(false);

  return (
    <>
      <mesh
        visible={false}
        position={[patch.x, ground + 1.4, patch.z]}
        scale={[patch.rx, 1, patch.rz]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          // Where the click meets the tops of the grass, not the side of
          // this shape.
          const top = ground + 1;
          const { origin, direction } = e.ray;
          hit.copy(origin).addScaledVector(direction, (top - origin.y) / direction.y);
          const inside = patchAt(hit.x, hit.z) === index;
          onRustle({
            x: inside ? hit.x : e.point.x,
            z: inside ? hit.z : e.point.z,
            patch: index,
          });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <cylinderGeometry args={[1, 1, 2.8, 20]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {hovered && (
        <Hint position={[patch.x, ground + 5, patch.z]}>rustle the grass</Hint>
      )}
    </>
  );
}

/**
 * @param {boolean} props.low - thinner grass, for small screens and slow machines
 * @param {Function} props.onRustle - called with { x, z, patch } for a click
 *   on a patch
 */
export default function TallGrass({ low = false, onRustle }) {
  const tuftSheet = useMemo(() => createSheet(tufts), []);
  const flowerSheet = useMemo(() => createSheet(flowers), []);
  const tuftMaterial = useMemo(
    () => createSpriteMaterial(tuftSheet, { sway: GRASS_SWAY }),
    [tuftSheet],
  );
  const flowerMaterial = useMemo(
    () => createSpriteMaterial(flowerSheet, { sway: GRASS_SWAY * 0.6 }),
    [flowerSheet],
  );

  const grass = useMemo(
    () => buildSprites(layTufts(low ? TUFTS_PER_TILE_LOW : TUFTS_PER_TILE), tuftMaterial),
    [low, tuftMaterial],
  );
  const blooms = useMemo(
    () => buildSprites(layFlowers(), flowerMaterial),
    [flowerMaterial],
  );

  useEffect(() => () => grass.geometry.dispose(), [grass]);
  useEffect(() => () => blooms.geometry.dispose(), [blooms]);
  useEffect(
    () => () => {
      tuftMaterial.dispose();
      flowerMaterial.dispose();
      tuftSheet.texture.dispose();
      flowerSheet.texture.dispose();
    },
    [tuftMaterial, flowerMaterial, tuftSheet, flowerSheet],
  );
  // The pointer may be over a patch when the page is left.
  useEffect(() => () => void (document.body.style.cursor = "default"), []);

  return (
    <>
      <primitive object={grass} />
      <primitive object={blooms} />
      {GRASS_PATCHES.map((_, index) => (
        <Patch key={index} index={index} onRustle={onRustle} />
      ))}
    </>
  );
}
